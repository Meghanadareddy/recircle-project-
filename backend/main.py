# Auto-reload trigger
from contextlib import asynccontextmanager

from fastapi import FastAPI, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware

from app.api.v1.admin import router as admin_router
from app.api.v1.auth import router as auth_router
from app.api.v1.categories import router as categories_router
from app.api.v1.chat import router as chat_router
from app.api.v1.factories import router as factories_router
from app.api.v1.notifications import router as notifications_router
from app.api.v1.pickups import router as pickups_router
from app.api.v1.processing import router as processing_router
from app.api.v1.rewards import router as rewards_router
from app.api.v1.system import router as system_router
from app.api.v1.users import router as users_router
from app.api.v1.waste import router as waste_router
from app.core.config import settings
from app.core.exceptions import register_exception_handlers
from app.core.logger import logger
from app.core.middleware import DistributedRateLimitingMiddleware, RequestLoggingMiddleware, SecurityHeadersMiddleware
from app.websockets.routes import router as ws_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Handles startup and shutdown lifecycle events."""
    logger.info("Initializing ReCircle Backend Services...")
    try:
        from app.core.database import engine
        from sqlalchemy import text
        async with engine.begin() as conn:
            # Create drivers table if not exists
            await conn.execute(text("""
                CREATE TABLE IF NOT EXISTS drivers (
                    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                    factory_id BIGINT UNSIGNED NOT NULL,
                    name VARCHAR(120) NOT NULL,
                    phone VARCHAR(15) NOT NULL,
                    vehicle_number VARCHAR(20) NOT NULL,
                    vehicle_type VARCHAR(50) NULL,
                    is_available TINYINT(1) DEFAULT 1 NOT NULL,
                    is_active TINYINT(1) DEFAULT 1 NOT NULL,
                    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                    CONSTRAINT fk_drivers_factory FOREIGN KEY (factory_id) REFERENCES factories (id) ON DELETE CASCADE
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
            """))

            # Check and add missing columns to users table safely
            for col_sql in [
                "ALTER TABLE users ADD COLUMN address VARCHAR(512) NULL AFTER phone;",
                "ALTER TABLE users ADD COLUMN latitude DECIMAL(10, 7) NULL AFTER fcm_token;",
                "ALTER TABLE users ADD COLUMN longitude DECIMAL(10, 7) NULL AFTER latitude;",
                "ALTER TABLE pickup_requests MODIFY COLUMN status ENUM('pending', 'requested', 'accepted', 'rejected', 'scheduled', 'driver_assigned', 'in_transit', 'arrived', 'collected', 'processing', 'recycled', 'completed', 'cancelled') NOT NULL DEFAULT 'pending';",
                "ALTER TABLE waste_listings MODIFY COLUMN status ENUM('draft', 'active', 'requested', 'accepted', 'scheduled', 'in_transit', 'collected', 'processing', 'completed', 'cancelled') NOT NULL DEFAULT 'draft';",
            ]:
                try:
                    await conn.execute(text(col_sql))
                except Exception:
                    pass  # Column already updated or exists

            # Auto-seed default waste categories when empty so listings never fail validation
            res_cat = await conn.execute(text("SELECT COUNT(*) FROM waste_categories;"))
            if (res_cat.scalar() or 0) == 0:
                await conn.execute(text("""
                    INSERT INTO waste_categories (id, name, slug, icon_url, description, reward_rate, display_order, is_visible, is_active, created_at, updated_at)
                    VALUES
                    (1, 'Plastic', 'plastic', '/icons/plastic.svg', 'PET bottles, HDPE containers, plastic packaging & industrial polymers.', 150.00, 1, 1, 1, NOW(), NOW()),
                    (2, 'Paper', 'paper', '/icons/paper.svg', 'Cardboard boxes, office paper, newspapers & paper packaging.', 80.00, 2, 1, 1, NOW(), NOW()),
                    (3, 'Metal', 'metal', '/icons/metal.svg', 'Aluminum cans, copper wiring, scrap iron, steel & brass fittings.', 300.00, 3, 1, 1, NOW(), NOW()),
                    (4, 'Glass', 'glass', '/icons/glass.svg', 'Intact & crushed glass bottles, jars & beverage containers.', 60.00, 4, 1, 1, NOW(), NOW()),
                    (5, 'E-Waste', 'e-waste', '/icons/ewaste.svg', 'Obsolete electronics, circuit boards, smartphones & computer hardware.', 500.00, 5, 1, 1, NOW(), NOW()),
                    (6, 'Organic', 'organic', '/icons/organic.svg', 'Compostable food waste, agricultural waste & green biomass.', 40.00, 6, 1, 1, NOW(), NOW());
                """))
                logger.info("Seeded default waste_categories (IDs 1-6).")

            # Auto-seed nearby verified recycling factories when empty
            res_fac = await conn.execute(text("SELECT COUNT(*) FROM factories WHERE deleted_at IS NULL;"))
            if (res_fac.scalar() or 0) == 0:
                import json
                from app.core.security import hash_password

                owner_row = await conn.execute(
                    text("SELECT id FROM users WHERE email = :email AND deleted_at IS NULL LIMIT 1;"),
                    {"email": "partner.hub@recircle.in"},
                )
                owner_id = owner_row.scalar()
                if not owner_id:
                    pw_hash = hash_password("ReCirclePartner@2026")
                    res_owner = await conn.execute(
                        text("""
                            INSERT INTO users (name, email, phone, address, password_hash, role, is_verified, is_active, created_at, updated_at)
                            VALUES (:name, :email, :phone, :address, :pw_hash, 'factory', 1, 1, NOW(), NOW());
                        """),
                        {
                            "name": "ReCircle Chennai Operations",
                            "email": "partner.hub@recircle.in",
                            "phone": "+914426811001",
                            "address": "SIDCO Industrial Estate, Thirumazhisai, Chennai",
                            "pw_hash": pw_hash,
                        },
                    )
                    owner_id = res_owner.lastrowid

                default_hours = json.dumps({
                    "mon": "08:00-20:00",
                    "tue": "08:00-20:00",
                    "wed": "08:00-20:00",
                    "thu": "08:00-20:00",
                    "fri": "08:00-20:00",
                    "sat": "09:00-18:00",
                })
                seed_factories = [
                    {
                        "name": "Thirumazhisai GreenTech Recycling Hub",
                        "description": "ISO-certified multi-stream recycling plant serving Thirumazhisai & Chembarambakkam.",
                        "address": "Plot 18, SIDCO Industrial Estate, Thirumazhisai, Chennai",
                        "latitude": 13.0528,
                        "longitude": 80.0586,
                        "city": "Thirumazhisai, Chennai",
                        "state": "Tamil Nadu",
                        "pincode": "600124",
                        "contact_email": "thirumazhisai@recircle.in",
                        "contact_phone": "+914426811011",
                        "rating": 4.85,
                        "total_reviews": 128,
                        "categories": [1, 2, 3, 4, 5, 6],
                    },
                    {
                        "name": "Chembarambakkam Eco Polymers & Scrap",
                        "description": "High-capacity polymer granulation, cardboard baling & metal sorting center.",
                        "address": "NH-48 Bengaluru Highway, Chembarambakkam, Thirumazhisai, Chennai",
                        "latitude": 13.0385,
                        "longitude": 80.0442,
                        "city": "Chembarambakkam, Chennai",
                        "state": "Tamil Nadu",
                        "pincode": "600123",
                        "contact_email": "chembarambakkam@recircle.in",
                        "contact_phone": "+914426811022",
                        "rating": 4.70,
                        "total_reviews": 94,
                        "categories": [1, 2, 3, 4, 6],
                    },
                    {
                        "name": "Poonamallee Circular E-Waste & Metals",
                        "description": "Authorized e-waste dismantling, copper recovery & battery recycling facility.",
                        "address": "42 Mount-Poonamallee High Road, Poonamallee, Chennai",
                        "latitude": 13.0472,
                        "longitude": 80.0945,
                        "city": "Poonamallee, Chennai",
                        "state": "Tamil Nadu",
                        "pincode": "600056",
                        "contact_email": "poonamallee@recircle.in",
                        "contact_phone": "+914426811033",
                        "rating": 4.80,
                        "total_reviews": 112,
                        "categories": [1, 3, 5],
                    },
                    {
                        "name": "Avadi CleanSphere Resource Recovery",
                        "description": "Neighborhood material recovery center for mixed household recyclables & organics.",
                        "address": "Sector 2, NM Road, Avadi, Chennai",
                        "latitude": 13.1143,
                        "longitude": 80.0970,
                        "city": "Avadi, Chennai",
                        "state": "Tamil Nadu",
                        "pincode": "600054",
                        "contact_email": "avadi@recircle.in",
                        "contact_phone": "+914426811044",
                        "rating": 4.65,
                        "total_reviews": 78,
                        "categories": [1, 2, 4, 6],
                    },
                    {
                        "name": "Ambattur Industrial Recycling Facility",
                        "description": "Industrial scrap, PET flake washing line & corporate IT asset recycling.",
                        "address": "Plot 74, III Main Road, Ambattur Industrial Estate, Chennai",
                        "latitude": 13.0965,
                        "longitude": 80.1618,
                        "city": "Ambattur, Chennai",
                        "state": "Tamil Nadu",
                        "pincode": "600058",
                        "contact_email": "ambattur@recircle.in",
                        "contact_phone": "+914426811055",
                        "rating": 4.75,
                        "total_reviews": 143,
                        "categories": [1, 2, 3, 4, 5],
                    },
                    {
                        "name": "Sriperumbudur Sustainable Materials Plant",
                        "description": "Large-scale automotive plastics, e-waste & industrial packaging recycler.",
                        "address": "SIPCOT Industrial Park Phase II, Sriperumbudur, Chennai",
                        "latitude": 12.9718,
                        "longitude": 79.9482,
                        "city": "Sriperumbudur, Chennai",
                        "state": "Tamil Nadu",
                        "pincode": "602105",
                        "contact_email": "sriperumbudur@recircle.in",
                        "contact_phone": "+914426811066",
                        "rating": 4.68,
                        "total_reviews": 86,
                        "categories": [1, 2, 3, 4, 5, 6],
                    },
                    {
                        "name": "Tambaram Bio-Compost & Paper Recovery",
                        "description": "Organic bio-composting, paper pulp recovery & glass cullet processing hub.",
                        "address": "115 GST Road, West Tambaram, Chennai",
                        "latitude": 12.9249,
                        "longitude": 80.1165,
                        "city": "Tambaram, Chennai",
                        "state": "Tamil Nadu",
                        "pincode": "600045",
                        "contact_email": "tambaram@recircle.in",
                        "contact_phone": "+914426811077",
                        "rating": 4.60,
                        "total_reviews": 67,
                        "categories": [2, 4, 6],
                    },
                    {
                        "name": "Guindy Urban Eco-Sort Center",
                        "description": "Central Chennai drop-off & zero-waste sorting hub for households and offices.",
                        "address": "SIDCO Thiru-Vi-Ka Industrial Estate, Guindy, Chennai",
                        "latitude": 13.0067,
                        "longitude": 80.2206,
                        "city": "Guindy, Chennai",
                        "state": "Tamil Nadu",
                        "pincode": "600032",
                        "contact_email": "guindy@recircle.in",
                        "contact_phone": "+914426811088",
                        "rating": 4.78,
                        "total_reviews": 154,
                        "categories": [1, 2, 3, 4, 5, 6],
                    },
                ]

                for f_item in seed_factories:
                    res_insert = await conn.execute(
                        text("""
                            INSERT INTO factories (
                                user_id, name, description, address, latitude, longitude,
                                city, state, pincode, contact_email, contact_phone,
                                operating_hours, rating, total_reviews, is_verified, is_active,
                                version, created_at, updated_at
                            ) VALUES (
                                :user_id, :name, :description, :address, :latitude, :longitude,
                                :city, :state, :pincode, :contact_email, :contact_phone,
                                :operating_hours, :rating, :total_reviews, 1, 1,
                                1, NOW(), NOW()
                            );
                        """),
                        {
                            "user_id": owner_id,
                            "name": f_item["name"],
                            "description": f_item["description"],
                            "address": f_item["address"],
                            "latitude": f_item["latitude"],
                            "longitude": f_item["longitude"],
                            "city": f_item["city"],
                            "state": f_item["state"],
                            "pincode": f_item["pincode"],
                            "contact_email": f_item["contact_email"],
                            "contact_phone": f_item["contact_phone"],
                            "operating_hours": default_hours,
                            "rating": f_item["rating"],
                            "total_reviews": f_item["total_reviews"],
                        },
                    )
                    factory_id = res_insert.lastrowid
                    for cat_id in f_item["categories"]:
                        await conn.execute(
                            text("INSERT INTO factory_waste_categories (factory_id, category_id) VALUES (:fid, :cid);"),
                            {"fid": factory_id, "cid": cat_id},
                        )
                logger.info(f"Seeded {len(seed_factories)} verified nearby recycling factories in Chennai / Thirumazhisai.")

            # Auto-seed full operational workspace data for primary demo user if no personal factory exists yet
            u_row = (await conn.execute(
                text("SELECT id, name, email, phone FROM users WHERE email = :email AND deleted_at IS NULL LIMIT 1;"),
                {"email": "saichandra@gmail.com"},
            )).first()
            if u_row:
                uid, u_name, u_email, u_phone = u_row
                has_fac = (await conn.execute(
                    text("SELECT id FROM factories WHERE user_id = :uid AND deleted_at IS NULL LIMIT 1;"),
                    {"uid": uid},
                )).scalar()
                if not has_fac:
                    import json as _json
                    from datetime import datetime, timedelta

                    fac_hours = _json.dumps({"mon": "08:00-20:00", "sat": "09:00-18:00"})
                    fac_res = await conn.execute(
                        text("""
                            INSERT INTO factories (
                                user_id, name, description, address, latitude, longitude,
                                city, state, pincode, contact_email, contact_phone,
                                operating_hours, rating, total_reviews, is_verified, is_active,
                                version, created_at, updated_at
                            ) VALUES (
                                :uid, :name, :desc, :addr, 13.0492, 80.0542,
                                'Thirumazhisai, Chennai', 'Tamil Nadu', '600124', :email, :phone,
                                :hours, 4.85, 42, 1, 1, 1, NOW(), NOW()
                            );
                        """),
                        {
                            "uid": uid,
                            "name": f"{u_name} Eco Recycling Hub",
                            "desc": "Primary Thirumazhisai recycling & circular materials processing center.",
                            "addr": "Plot 9, SIDCO Industrial Estate, Thirumazhisai, Chennai",
                            "email": u_email,
                            "phone": u_phone or "+919840100200",
                            "hours": fac_hours,
                        },
                    )
                    user_factory_id = fac_res.lastrowid
                    for cid in range(1, 7):
                        await conn.execute(
                            text("INSERT INTO factory_waste_categories (factory_id, category_id) VALUES (:fid, :cid);"),
                            {"fid": user_factory_id, "cid": cid},
                        )

                    for d_name, d_phone, d_veh, d_type in [
                        ("Karthik Raja", "+919840112233", "TN-09-EC-4102", "1.5T EV Truck"),
                        ("Suresh Babu", "+919840445566", "TN-12-RC-8821", "Mini Tipper"),
                        ("Prakash M", "+919840778899", "TN-10-EV-3309", "Cargo Van"),
                    ]:
                        await conn.execute(
                            text("""
                                INSERT INTO drivers (factory_id, name, phone, vehicle_number, vehicle_type, is_available, is_active)
                                VALUES (:fid, :name, :phone, :veh, :vtype, 1, 1);
                            """),
                            {"fid": user_factory_id, "name": d_name, "phone": d_phone, "veh": d_veh, "vtype": d_type},
                        )

                    now = datetime.utcnow()
                    listing_specs = [
                        (2, "Corrugated Cardboard & Newspaper Stacks", "Bundled dry cartons and office paper ready for baling.", 14.50, "draft", 1160),
                        (3, "Pressed Aluminum Cans & Copper Wire", "Sorted aluminum beverage cans and scrap wiring.", 9.20, "requested", 2760),
                        (4, "Rinsed Beverage Glass Bottles", "Mixed clear and amber glass bottles packed in crates.", 16.00, "scheduled", 960),
                        (5, "Retired Office Laptops & Monitors", "Non-working LCD monitors and desktop motherboards.", 12.80, "in_transit", 6400),
                        (1, "Sorted PET Plastic Water Bottles", "Clean crushed clear PET bottles sorted by polymer grade.", 24.00, "completed", 3600),
                        (6, "Garden & Organic Compost Lot", "Trimmed green biomass suitable for bio-composting.", 11.00, "cancelled", 440),
                    ]
                    seeded_listing_ids: dict[str, int] = {}
                    for cat_id, title, desc, qty, st, pts in listing_specs:
                        res_l = await conn.execute(
                            text("""
                                INSERT INTO waste_listings (
                                    user_id, category_id, title, description, quantity_kg, quantity_unit,
                                    status, pickup_address, pickup_latitude, pickup_longitude, pickup_city,
                                    images, reward_points_earned, version, created_at, updated_at
                                ) VALUES (
                                    :uid, :cid, :title, :desc, :qty, 'kg',
                                    :st, 'Neduncheri, Chembarambakkam, Thirumazhisai', 13.0479, 80.0521, 'Thirumazhisai, Chennai',
                                    '[]', :pts, 1, NOW(), NOW()
                                );
                            """),
                            {"uid": uid, "cid": cat_id, "title": title, "desc": desc, "qty": qty, "st": st, "pts": pts},
                        )
                        seeded_listing_ids[st] = res_l.lastrowid

                    pickup_specs = [
                        (seeded_listing_ids["requested"], "pending", None, None, None, None, 180.00, 9.20, None),
                        (seeded_listing_ids["requested"], "accepted", (now + timedelta(days=1)).date(), "10:00-13:00", None, None, 220.00, 10.00, None),
                        (seeded_listing_ids["scheduled"], "scheduled", (now + timedelta(days=2)).date(), "14:00-17:00", None, None, 290.00, 16.00, None),
                        (seeded_listing_ids["scheduled"], "driver_assigned", (now + timedelta(days=1)).date(), "09:00-12:00", "Karthik Raja", "TN-09-EC-4102", 310.00, 14.50, None),
                        (seeded_listing_ids["in_transit"], "in_transit", now.date(), "11:00-14:00", "Suresh Babu", "TN-12-RC-8821", 420.00, 12.80, None),
                        (seeded_listing_ids["completed"], "completed", (now - timedelta(days=3)).date(), "10:00-13:00", "Karthik Raja", "TN-09-EC-4102", 360.00, 24.00, now - timedelta(days=3)),
                        (seeded_listing_ids["completed"], "completed", (now - timedelta(days=2)).date(), "15:00-18:00", "Prakash M", "TN-10-EV-3309", 280.00, 18.00, now - timedelta(days=2)),
                        (seeded_listing_ids["completed"], "completed", (now - timedelta(days=1)).date(), "09:00-12:00", "Suresh Babu", "TN-12-RC-8821", 210.00, 14.00, now - timedelta(days=1)),
                        (seeded_listing_ids["cancelled"], "cancelled", None, None, None, None, 140.00, 11.00, None),
                    ]
                    completed_pickup_ids: list[int] = []
                    transit_pickup_id = None
                    for l_id, p_st, s_date, s_slot, d_name, v_num, price, act_w, comp_dt in pickup_specs:
                        res_p = await conn.execute(
                            text("""
                                INSERT INTO pickup_requests (
                                    waste_listing_id, factory_id, user_id, status, message, offered_price,
                                    scheduled_date, scheduled_time_slot, driver_name, driver_phone, vehicle_number,
                                    truck_lat, truck_lng, actual_weight_kg, completed_at, version, created_at, updated_at
                                ) VALUES (
                                    :lid, :fid, :uid, :st, :msg, :price,
                                    :sdate, :sslot, :dname, :dphone, :vnum,
                                    13.0485, 80.0560, :actw, :compdt, 1, NOW(), NOW()
                                );
                            """),
                            {
                                "lid": l_id,
                                "fid": user_factory_id,
                                "uid": uid,
                                "st": p_st,
                                "msg": f"Operational collection batch ({p_st})",
                                "price": price,
                                "sdate": s_date,
                                "sslot": s_slot,
                                "dname": d_name,
                                "dphone": "+919840112233" if d_name else None,
                                "vnum": v_num,
                                "actw": act_w,
                                "compdt": comp_dt,
                            },
                        )
                        p_id = res_p.lastrowid
                        if p_st == "completed":
                            completed_pickup_ids.append(p_id)
                        elif p_st == "in_transit":
                            transit_pickup_id = p_id

                    if completed_pickup_ids:
                        for stage, note in [
                            ("received", "Weighed & logged at Thirumazhisai bay"),
                            ("sorting", "Separated polymers & cardboard bales"),
                            ("processing", "Granulation & wash cycle complete"),
                            ("recycled", "Ready for pellet dispatch"),
                        ]:
                            await conn.execute(
                                text("""
                                    INSERT INTO processing_status (pickup_request_id, stage, note, updated_by, created_at, updated_at)
                                    VALUES (:pid, :stage, :note, :uid, NOW(), NOW());
                                """),
                                {"pid": completed_pickup_ids[0], "stage": stage, "note": note, "uid": uid},
                            )
                    if transit_pickup_id:
                        await conn.execute(
                            text("""
                                INSERT INTO processing_status (pickup_request_id, stage, note, updated_by, created_at, updated_at)
                                VALUES (:pid, 'received', 'Inward dock slot reserved', :uid, NOW(), NOW());
                            """),
                            {"pid": transit_pickup_id, "uid": uid},
                        )

                    has_tx = (await conn.execute(
                        text("SELECT COUNT(*) FROM reward_transactions WHERE user_id = :uid;"),
                        {"uid": uid},
                    )).scalar() or 0
                    if has_tx == 0 and len(completed_pickup_ids) >= 2:
                        tx_rows = [
                            (completed_pickup_ids[0], "credit", 2400, 2400, 360.00, "Recycling reward credit for Sorted PET Plastic pickup", now - timedelta(days=3)),
                            (completed_pickup_ids[1], "credit", 1500, 3900, 280.00, "Recycling reward credit for E-Waste hardware batch", now - timedelta(days=2)),
                            (None, "bonus", 450, 4350, 0.00, "Green Champion Eco-Tier Bonus (pending settlement audit)", now - timedelta(days=1)),
                            (None, "redemption", -500, 3850, -50.00, "Redeemed 500 pts to UPI Wallet Cash", now - timedelta(hours=18)),
                            (None, "debit", -100, 3750, -10.00, "Green pickup packaging adjustment", now - timedelta(hours=6)),
                        ]
                        for p_ref, t_type, pts, bal, amt, desc, dt in tx_rows:
                            await conn.execute(
                                text("""
                                    INSERT INTO reward_transactions (
                                        user_id, pickup_request_id, type, points, balance_after, amount, description, created_at, updated_at
                                    ) VALUES (:uid, :pref, :t_type, :pts, :bal, :amt, :desc, :dt, :dt);
                                """),
                                {"uid": uid, "pref": p_ref, "t_type": t_type, "pts": pts, "bal": bal, "amt": amt, "desc": desc, "dt": dt},
                            )
                        await conn.execute(
                            text("UPDATE users SET reward_points = 3750, wallet_balance = 580.00 WHERE id = :uid;"),
                            {"uid": uid},
                        )
                    logger.info("Seeded full operational listings, pickups, factory hub, and reward transactions.")
    except Exception as err:
        logger.warning(f"Database column sync notice: {err}")
    yield
    logger.info("Shutting down ReCircle Backend Services...")
    # Add shutdown logic here (e.g. closing connection pools)

# Initialize FastAPI instance
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.VERSION,
    debug=settings.DEBUG,
    lifespan=lifespan,
    docs_url="/docs" if settings.ENVIRONMENT != "production" else None,
    redoc_url="/redoc" if settings.ENVIRONMENT != "production" else None,
    openapi_url="/openapi.json" if settings.ENVIRONMENT != "production" else None,
)

# 1. Register Global Exception Handlers
register_exception_handlers(app)

# 2. Register Middleware Stack (Order of execution: bottom to top)
app.add_middleware(RequestLoggingMiddleware)
app.add_middleware(DistributedRateLimitingMiddleware)
app.add_middleware(SecurityHeadersMiddleware)
app.add_middleware(GZipMiddleware, minimum_size=1000)
app.add_middleware(
    TrustedHostMiddleware, 
    allowed_hosts=["*"]  # Allow any host during development (LAN IPs, localhost, etc.)
)

# CORS middleware to permit browser access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Restrict this to specific staging/prod domains in production env
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 3. Register Routers
app.include_router(auth_router, prefix="/api/v1")
app.include_router(users_router, prefix="/api/v1")
app.include_router(factories_router, prefix="/api/v1")
app.include_router(categories_router, prefix="/api/v1")
app.include_router(waste_router, prefix="/api/v1")
app.include_router(pickups_router, prefix="/api/v1")
app.include_router(processing_router, prefix="/api/v1")
app.include_router(rewards_router, prefix="/api/v1")
app.include_router(notifications_router, prefix="/api/v1")
app.include_router(chat_router, prefix="/api/v1")
app.include_router(admin_router, prefix="/api/v1")
app.include_router(system_router, prefix="/api/v1")
app.include_router(ws_router)
app.include_router(ws_router, prefix="/api/v1")
import os
from fastapi.staticfiles import StaticFiles

# Ensure local uploads directory exists
os.makedirs("uploads", exist_ok=True)
app.mount("/static/uploads", StaticFiles(directory="uploads"), name="uploads")
app.mount("/api/v1/static/uploads", StaticFiles(directory="uploads"), name="api_uploads")

# 4. Health Check Endpoint
@app.get("/health", status_code=status.HTTP_200_OK, tags=["System Health"])
async def health_check():
    """Simple API to monitor the responsiveness of the backend."""
    return {"status": "healthy", "timestamp": "ok"}

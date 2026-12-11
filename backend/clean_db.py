import asyncio
import logging
from sqlalchemy import text
from app.core.database import engine

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("clean_db")

async def clean_database():
    logger.info("Starting database cleanup & re-seeding...")
    async with engine.begin() as conn:
        # Disable foreign key checks for table truncate/cleanup
        await conn.execute(text("SET FOREIGN_KEY_CHECKS = 0;"))

        logger.info("Clearing operational tables...")
        tables_to_clear = [
            "processing_status",
            "pickup_requests",
            "reward_transactions",
            "chat_messages",
            "notifications",
            "factory_reviews",
            "waste_listings",
            "otp_tokens",
            "admin_action_logs"
        ]

        for table in tables_to_clear:
            try:
                await conn.execute(text(f"TRUNCATE TABLE {table};"))
                logger.info(f"Cleared table: {table}")
            except Exception as e:
                logger.warning(f"Could not truncate {table}: {e}")

        # Reset user balances and reward points
        logger.info("Resetting user reward points and wallet balances...")
        await conn.execute(text("UPDATE users SET reward_points = 0, wallet_balance = 0.00 WHERE role != 'admin';"))

        # Seed or update Admin User credentials
        from app.core.security import hash_password
        admin_email = "admin@recircle.com"
        admin_pass_hash = hash_password("Admin@123")
        res_adm = await conn.execute(text("SELECT id FROM users WHERE role='admin' OR email=:email LIMIT 1;"), {"email": admin_email})
        adm_row = res_adm.fetchone()
        if adm_row:
            await conn.execute(text("UPDATE users SET password_hash=:hash, role='admin', is_verified=1, is_active=1 WHERE id=:id;"), {"hash": admin_pass_hash, "id": adm_row[0]})
        else:
            await conn.execute(text("""
                INSERT INTO users (name, email, phone, password_hash, role, is_verified, is_active, reward_points, wallet_balance, version, created_at, updated_at)
                VALUES ('ReCircle Admin', :email, '+919876543210', :hash, 'admin', 1, 1, 1000, 5000.00, 1, NOW(), NOW());
            """), {"email": admin_email, "hash": admin_pass_hash})

        # Reset factory ratings
        logger.info("Resetting factory ratings...")
        await conn.execute(text("UPDATE factories SET rating = 5.00, total_reviews = 0;"))

        # Check and seed default waste categories if missing
        res_cat = await conn.execute(text("SELECT id FROM waste_categories LIMIT 1;"))
        if not res_cat.fetchone():
            logger.info("Seeding default waste categories...")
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

        # Seed initial demo waste listing & pickup request for instant testing
        res_user = await conn.execute(text("SELECT id FROM users WHERE role='user' LIMIT 1;"))
        u_row = res_user.fetchone()
        u_id = u_row[0] if u_row else 1

        res_fac = await conn.execute(text("SELECT id FROM factories LIMIT 1;"))
        f_row = res_fac.fetchone()
        f_id = f_row[0] if f_row else 1

        logger.info(f"Seeding demo waste listing for user #{u_id}...")
        await conn.execute(text(f"""
            INSERT INTO waste_listings (user_id, category_id, title, description, quantity_kg, quantity_unit, status, pickup_address, pickup_latitude, pickup_longitude, pickup_city, preferred_pickup_date, preferred_time_slot, images, notes, version, created_at, updated_at)
            VALUES ({u_id}, 1, 'Bulk Industrial Polyethylene & PET Plastics', 'Recyclable clean plastic scrap batch ready for hub collection.', 50.00, 'kg', 'requested', 'Plot 14, Tellapur Main Road, Tellapur, Hyderabad', 17.4486, 78.3498, 'Hyderabad', CURDATE(), '09:00-12:00', '[]', 'Handle with care', 1, NOW(), NOW());
        """))

        res_list = await conn.execute(text("SELECT LAST_INSERT_ID();"))
        l_id = res_list.fetchone()[0]

        logger.info(f"Seeding demo pending pickup request #{l_id}...")
        await conn.execute(text(f"""
            INSERT INTO pickup_requests (waste_listing_id, factory_id, user_id, status, offered_price, actual_weight_kg, message, driver_name, driver_phone, vehicle_number, scheduled_date, scheduled_time_slot, version, created_at, updated_at)
            VALUES ({l_id}, {f_id}, {u_id}, 'pending', 750.00, 50.00, 'Factory center dispatch ready for collection.', 'Ramesh Kumar', '+91 98765 43210', 'KA-01-ME-1234', CURDATE(), '09:00-12:00', 1, NOW(), NOW());
        """))

        # Re-enable foreign key checks
        await conn.execute(text("SET FOREIGN_KEY_CHECKS = 1;"))

    logger.info("Database cleanup & re-seeding finished successfully! Fresh demo listing & pickup request initialized.")

if __name__ == "__main__":
    asyncio.run(clean_database())

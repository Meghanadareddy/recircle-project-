import asyncio
from app.core.database import engine
from sqlalchemy import text

async def main():
    print("Starting database schema synchronization...")
    async with engine.begin() as conn:
        res_users = await conn.execute(text("SELECT id, name, email, role, phone, address FROM users;"))
        users = res_users.fetchall()
        print("CURRENT USERS IN DB:", users)

        res_fac = await conn.execute(text("SELECT id, user_id, name, city, state FROM factories;"))
        factories = res_fac.fetchall()
        print("CURRENT FACTORIES IN DB:", factories)

        # Seed factory for factory users if no factory record exists
        for u in users:
            u_id, u_name, u_email, u_role, u_phone, u_address = u
            if u_role == 'factory':
                fac_check = await conn.execute(text(f"SELECT id FROM factories WHERE user_id={u_id};"))
                if not fac_check.fetchone():
                    print(f"Creating factory record for user #{u_id} ({u_name})...")
                    factory_name = f"{u_name} Recycling Center"
                    addr = u_address or "123 Industrial Processing Zone"
                    phone = u_phone or "+919876543210"
                    await conn.execute(text(f"""
                        INSERT INTO factories (user_id, name, description, address, city, state, pincode, latitude, longitude, contact_email, contact_phone, operating_hours, rating, total_reviews, is_verified, is_active, version, created_at, updated_at)
                        VALUES ({u_id}, '{factory_name}', 'Automated recycling processing plant', '{addr}', 'Hyderabad', 'Telangana', '500001', 17.3850, 78.4867, '{u_email}', '{phone}', '{{"mon": "08:00-20:00"}}', 5.00, 0, 1, 1, 1, NOW(), NOW());
                    """))
                    print(f"Factory created for user #{u_id}!")

        res_fac_after = await conn.execute(text("SELECT id, user_id, name, city, state FROM factories;"))
        print("UPDATED FACTORIES IN DB:", res_fac_after.fetchall())
    print("Migration finished!")

if __name__ == "__main__":
    asyncio.run(main())

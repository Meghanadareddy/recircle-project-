import asyncio
import sys
import os

# Add parent dir to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from sqlalchemy import text
from app.core.database import engine

async def patch_db():
    print("Connecting to database to check and patch waste_categories table...")
    async with engine.begin() as conn:
        try:
            # Check if display_order column exists
            result = await conn.execute(text("SHOW COLUMNS FROM waste_categories LIKE 'display_order';"))
            row = result.fetchone()
            if not row:
                print("Column 'display_order' missing. Executing ALTER TABLE...")
                await conn.execute(text("ALTER TABLE waste_categories ADD COLUMN display_order INT DEFAULT 0 NOT NULL;"))
                print("Successfully added 'display_order' column to waste_categories table!")
            else:
                print("Column 'display_order' already exists in waste_categories table.")

            # Check if categories table is empty and seed default categories
            count_res = await conn.execute(text("SELECT COUNT(*) FROM waste_categories;"))
            count = count_res.scalar()
            if count == 0:
                print("Seeding default waste categories...")
                await conn.execute(text("""
                    INSERT INTO waste_categories (name, slug, description, reward_rate, is_active, display_order)
                    VALUES 
                    ('Plastic', 'plastic', 'PET bottles, HDPE containers, plastic packaging & industrial polymers.', 150.0, 1, 1),
                    ('Paper', 'paper', 'Cardboard boxes, office paper, newspapers & paper packaging.', 80.0, 1, 2),
                    ('Metal', 'metal', 'Aluminum cans, copper wiring, scrap iron, steel & brass fittings.', 300.0, 1, 3),
                    ('Glass', 'glass', 'Intact & crushed glass bottles, jars & beverage containers.', 60.0, 1, 4),
                    ('E-Waste', 'e-waste', 'Obsolete electronics, circuit boards, smartphones & computer hardware.', 500.0, 1, 5),
                    ('Organic', 'organic', 'Compostable food waste, agricultural waste & green biomass.', 40.0, 1, 6);
                """))
                print("Successfully seeded 6 default waste categories!")
        except Exception as e:
            print(f"Error checking/patching database: {e}")

if __name__ == "__main__":
    asyncio.run(patch_db())

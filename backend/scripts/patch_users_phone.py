import asyncio
import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from sqlalchemy import text
from app.core.database import engine

async def patch_users_phone():
    print("Modifying users table to allow NULL phone numbers...")
    async with engine.begin() as conn:
        try:
            await conn.execute(text("ALTER TABLE users MODIFY COLUMN phone VARCHAR(20) NULL;"))
            print("Successfully updated users table: 'phone' column is now NULLABLE!")
        except Exception as e:
            print(f"Error updating users table: {e}")

if __name__ == "__main__":
    asyncio.run(patch_users_phone())

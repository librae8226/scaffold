"""
Seed script for initial data.
Run: python -m scripts.seed
"""
import asyncio
import os

import asyncpg
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

DB_URL = os.environ.get(
    "DATABASE_URL",
    "postgresql+asyncpg://app:app_secret@localhost:5432/appdb",
)


def get_dsn(url: str) -> str:
    """Convert SQLAlchemy URL to asyncpg DSN."""
    # postgresql+asyncpg://user:pass@host:port/db -> postgresql://user:pass@host:port/db
    return url.replace("+asyncpg", "")


async def seed():
    dsn = get_dsn(DB_URL)
    conn = await asyncpg.connect(dsn)

    # Create admin user
    admin_email = "admin@example.com"
    admin_password = "admin123"
    password_hash = pwd_context.hash(admin_password)

    existing = await conn.fetchrow(
        "SELECT id FROM users WHERE email = $1",
        admin_email,
    )

    if existing:
        print(f"Admin user already exists: {admin_email}")
    else:
        await conn.execute(
            """
            INSERT INTO users (email, password_hash, name, role, is_active)
            VALUES ($1, $2, $3, $4, $5)
            """,
            admin_email,
            password_hash,
            "Administrator",
            1,  # admin role
            True,
        )
        print(f"Created admin user: {admin_email} / {admin_password}")

    await conn.close()
    print("Seed completed.")


if __name__ == "__main__":
    asyncio.run(seed())

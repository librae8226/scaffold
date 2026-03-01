"""
Seed script for initial data.
Run: docker compose exec backend python -m scripts.seed

Default admin credentials (change after first login):
  email:    admin@example.com
  password: admin123
"""
import asyncio
import os

from sqlalchemy import select
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker

from app.core.security import get_password_hash

DATABASE_URL = os.environ.get(
    "DATABASE_URL",
    "postgresql+asyncpg://app:app_secret@localhost:5432/appdb",
)

ADMIN_EMAIL = os.environ.get("SEED_ADMIN_EMAIL", "admin@example.com")
ADMIN_PASSWORD = os.environ.get("SEED_ADMIN_PASSWORD", "admin123")
ADMIN_NAME = os.environ.get("SEED_ADMIN_NAME", "Administrator")


async def seed() -> None:
    # Import here so models are registered before engine is used
    from app.models import User  # noqa: F401

    engine = create_async_engine(DATABASE_URL, echo=False)
    SessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

    async with SessionLocal() as db:
        result = await db.execute(select(User).where(User.email == ADMIN_EMAIL))
        existing = result.scalar_one_or_none()

        if existing:
            print(f"Admin user already exists: {ADMIN_EMAIL}")
        else:
            admin = User(
                email=ADMIN_EMAIL,
                password_hash=get_password_hash(ADMIN_PASSWORD),
                name=ADMIN_NAME,
                role=1,
                is_active=True,
            )
            db.add(admin)
            await db.commit()
            print(f"Created admin user: {ADMIN_EMAIL}")
            print("IMPORTANT: Change the default password after first login.")

    await engine.dispose()
    print("Seed completed.")


if __name__ == "__main__":
    asyncio.run(seed())

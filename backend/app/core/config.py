from typing import List

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    DATABASE_URL: str = "postgresql+asyncpg://app:app_secret@localhost:5432/appdb"
    SECRET_KEY: str = "your-secret-key-here"
    ENVIRONMENT: str = "development"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    # Comma-separated list of allowed CORS origins for production.
    # Example: "https://app.example.com,https://admin.example.com"
    ALLOWED_ORIGINS: str = ""

    @property
    def cors_origins(self) -> List[str]:
        if self.ENVIRONMENT == "development":
            return ["*"]
        if self.ALLOWED_ORIGINS:
            return [o.strip() for o in self.ALLOWED_ORIGINS.split(",") if o.strip()]
        return []

    class Config:
        env_file = ".env"


settings = Settings()

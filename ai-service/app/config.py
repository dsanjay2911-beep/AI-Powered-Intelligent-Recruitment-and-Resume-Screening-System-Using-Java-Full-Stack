import os
from dataclasses import dataclass
from functools import lru_cache

try:
    from dotenv import load_dotenv

    load_dotenv()
except ImportError:
    pass


@dataclass(frozen=True)
class Settings:
    """Application configuration loaded from environment variables or .env."""

    app_name: str = os.getenv("APP_NAME", "TalentIQ AI Service")
    app_version: str = os.getenv("APP_VERSION", "0.1.0")
    app_env: str = os.getenv("APP_ENV", "development")
    port: int = int(os.getenv("PORT", "8000"))
    allowed_origins: str = os.getenv("ALLOWED_ORIGINS", "http://localhost:8080,http://localhost:5173")
    model_dir: str = os.getenv("MODEL_DIR", "models")

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.allowed_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()

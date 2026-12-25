from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "UrjaSutra API"
    app_version: str = "0.1.0"
    phase: int = 11
    release_mode: str = "demo"
    api_cors_origins: str = "http://localhost:3000"
    database_url: str = "sqlite:///./urjasutra.db"
    redis_url: str = "redis://localhost:6379/0"
    s3_endpoint_url: str = "http://localhost:9000"
    s3_bucket: str = "urjasutra"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @property
    def cors_origins(self) -> list[str]:
        origins = [origin.strip() for origin in self.api_cors_origins.split(",") if origin.strip()]
        if "http://localhost:3000" not in origins:
            origins.append("http://localhost:3000")
        if "http://127.0.0.1:3000" not in origins:
            origins.append("http://127.0.0.1:3000")
        return origins


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()

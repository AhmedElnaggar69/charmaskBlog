from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    secret_key: str
    admin_password_hash: str
    admin_username: str = "admin"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60

    database_url: str = ""
    cors_origins: str = "http://localhost:5173"

    model_config = SettingsConfigDict(env_file=Path(__file__).resolve().parent / ".env")


settings = Settings()
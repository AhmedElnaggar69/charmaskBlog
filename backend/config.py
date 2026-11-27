from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    secret_key: str                    # signs the JWTs
    admin_password_hash: str           # argon2 hash, made with make_hash.py
    admin_username: str = "admin"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60

    # absolute path, so it works no matter where uvicorn is launched from
    model_config = SettingsConfigDict(env_file=Path(__file__).resolve().parent / ".env")


# the app refuses to start if secret_key or admin_password_hash are missing
settings = Settings()
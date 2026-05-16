from functools import lru_cache
from pathlib import Path

from dotenv import load_dotenv
from pydantic import BaseModel, Field, ValidationError, field_validator

BASE_DIR = Path(__file__).resolve().parents[2]
load_dotenv(BASE_DIR / ".env")


def _read_env(name: str) -> str | None:
    from os import getenv

    return getenv(name)


class Settings(BaseModel):
    app_name: str = Field(default="RAGProbe API")
    app_env: str = Field(default="development")
    app_debug: bool = Field(default=True)
    app_host: str = Field(default="0.0.0.0")
    app_port: int = Field(default=8000)
    api_v1_prefix: str = Field(default="/api/v1")
    mongodb_url: str = Field(default="mongodb://localhost:27017")
    mongodb_db_name: str = Field(default="ragprobe")
    mongodb_server_selection_timeout_ms: int = Field(default=3000)
    backend_cors_origins: list[str] = Field(
        default_factory=lambda: ["http://localhost:3000", "http://127.0.0.1:3000"]
    )
    max_upload_size: int = Field(default=50 * 1024 * 1024)
    upload_dir: str = Field(default=str(BASE_DIR / "uploads"))
    vector_store_dir: str = Field(default=str(BASE_DIR / "vector_store"))
    embedding_model: str = Field(default="sentence-transformers/all-MiniLM-L6-v2")
    embedding_dim: int = Field(default=384)
    retrieval_top_k: int = Field(default=5)

    @field_validator("backend_cors_origins", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: str | list[str]) -> list[str]:
        if isinstance(value, list):
            return value
        return [origin.strip() for origin in value.split(",") if origin.strip()]

    @field_validator("api_v1_prefix")
    @classmethod
    def validate_api_prefix(cls, value: str) -> str:
        if not value.startswith("/"):
            msg = "API prefix must start with '/'."
            raise ValueError(msg)
        return value.rstrip("/") or "/"


@lru_cache
def get_settings() -> Settings:
    env_data = {
        "app_name": _read_env("APP_NAME"),
        "app_env": _read_env("APP_ENV"),
        "app_debug": _read_env("APP_DEBUG"),
        "app_host": _read_env("APP_HOST"),
        "app_port": _read_env("APP_PORT"),
        "api_v1_prefix": _read_env("API_V1_PREFIX"),
        "mongodb_url": _read_env("MONGODB_URL"),
        "mongodb_db_name": _read_env("MONGODB_DB_NAME"),
        "mongodb_server_selection_timeout_ms": _read_env("MONGODB_SERVER_SELECTION_TIMEOUT_MS"),
        "backend_cors_origins": _read_env("BACKEND_CORS_ORIGINS"),
    }
    filtered_env_data = {key: value for key, value in env_data.items() if value not in (None, "")}

    try:
        return Settings.model_validate(filtered_env_data)
    except ValidationError as exc:
        msg = f"Invalid environment configuration: {exc}"
        raise RuntimeError(msg) from exc


settings = get_settings()

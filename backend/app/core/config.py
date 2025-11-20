"""
Configuration management using Pydantic Settings.
Loads environment variables from .env file.
"""
from typing import List
from pydantic import ConfigDict
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    model_config = ConfigDict(
        env_file=".env",
        case_sensitive=True,
        extra="ignore"  # Ignore extra variables in .env
    )

    # Application
    APP_NAME: str = "ProductVision"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False

    # Server
    HOST: str = "0.0.0.0"
    PORT: int = 8000

    # CORS
    CORS_ORIGINS: str = "http://localhost:3000"

    # AI Model
    MODEL_TYPE: str = "llava"
    OLLAMA_HOST: str = "http://localhost:11434"
    MODEL_TIMEOUT_SECONDS: int = 120

    # Image Processing
    MAX_UPLOAD_SIZE_MB: int = 5

    # Security
    RATE_LIMIT: str = "10/minute"


    @property
    def cors_origins_list(self) -> List[str]:
        """Convert comma-separated CORS origins to list."""
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",")]


# Singleton instance
settings = Settings()

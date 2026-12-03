# from pydantic_settings import BaseSettings, SettingsConfigDict


# class Settings(BaseSettings):
#     PROJECT_NAME: str = "Food & Calorie Journal API"
#     MONGODB_URL: str = "mongodb://localhost:27017"
#     DATABASE_NAME: str = "food_journal"
#     FRONTEND_URL: str = "http://localhost:3000"

#     SECRET_KEY: str
#     ALGORITHM: str = "HS256"
#     ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

#     model_config = SettingsConfigDict(env_file=".env")


# settings = Settings()
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    PROJECT_NAME: str = "Food & Calorie Journal API"
    MONGODB_URL: str = "mongodb://localhost:27017"
    DATABASE_NAME: str = "food_journal"
    FRONTEND_URL: str = "http://localhost:3000"

    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    AI_PROVIDER: str = "ollama"
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    OLLAMA_MODEL: str = "llama3.2:3b"
    OLLAMA_VISION_MODEL: str = "gemma3:latest"
    AI_TIMEOUT_SECONDS: int = 120
    AI_RATE_LIMIT_PER_HOUR: int = 30

    model_config = SettingsConfigDict(env_file=".env")


settings = Settings()
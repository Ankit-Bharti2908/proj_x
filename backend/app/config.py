from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    database_url: str = "sqlite+aiosqlite:///./neolearn.db"
    anthropic_api_key: str = ""
    anthropic_model: str = "claude-sonnet-4-20250514"
    ai_max_tokens_qa: int = 4096
    ai_max_tokens_artifact: int = 8192
    ai_temperature_qa: float = 0.7
    ai_temperature_quiz: float = 0.4
    ai_temperature_notes: float = 0.6
    ai_temperature_lesson: float = 0.6
    cors_origins: list[str] = ["http://localhost:3000"]
    mock_user_id: str = "00000000-0000-0000-0000-000000000001"

    class Config:
        env_file = ".env"

settings = Settings()

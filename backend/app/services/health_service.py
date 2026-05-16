from app.core.config import settings
from app.db.mongodb import mongodb
from app.schemas.health import DatabaseHealthResponse, HealthResponse


class HealthService:
    @staticmethod
    async def get_application_health() -> HealthResponse:
        return HealthResponse(status="healthy")

    @staticmethod
    async def get_database_health() -> DatabaseHealthResponse:
        await mongodb.ping()
        return DatabaseHealthResponse(status="healthy", database=settings.mongodb_db_name)

from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase

from app.core.config import settings
from app.core.errors import APIError


class MongoDatabase:
    def __init__(self) -> None:
        self.client: AsyncIOMotorClient | None = None
        self.database: AsyncIOMotorDatabase | None = None

    async def connect(self) -> None:
        self.client = AsyncIOMotorClient(
            settings.mongodb_url,
            serverSelectionTimeoutMS=settings.mongodb_server_selection_timeout_ms,
        )
        self.database = self.client[settings.mongodb_db_name]
        await self.client.admin.command("ping")

    async def disconnect(self) -> None:
        if self.client is not None:
            self.client.close()
        self.client = None
        self.database = None

    async def ping(self) -> bool:
        if self.client is None:
            raise APIError("MongoDB client is not initialized.", status_code=503)
        await self.client.admin.command("ping")
        return True

    def get_database(self) -> AsyncIOMotorDatabase:
        if self.database is None:
            raise APIError("MongoDB database is not initialized.", status_code=503)
        return self.database


mongodb = MongoDatabase()

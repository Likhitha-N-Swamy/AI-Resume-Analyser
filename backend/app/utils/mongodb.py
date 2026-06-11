from __future__ import annotations

from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase

from app.core.config import settings

_client: AsyncIOMotorClient | None = None
_db: AsyncIOMotorDatabase | None = None


def connect_to_mongo() -> None:
    global _client, _db
    _client = AsyncIOMotorClient(settings.mongodb_uri)
    _db = _client[settings.mongodb_db]


def close_mongo_connection() -> None:
    global _client, _db
    if _client is not None:
        _client.close()
    _client = None
    _db = None


def get_db() -> AsyncIOMotorDatabase:
    if _db is None:
        raise RuntimeError("MongoDB is not initialized")
    return _db


async def ensure_indexes() -> None:
    db = get_db()
    await db["users"].create_index([("email", 1)], unique=True)
    await db["resumes"].create_index([("created_at", 1)])
    await db["resumes"].create_index([("user_id", 1)])
    await db["resumes"].create_index([("sha256", 1)])
    await db["jobs"].create_index([("created_at", 1)])
    await db["jobs"].create_index([("user_id", 1)])

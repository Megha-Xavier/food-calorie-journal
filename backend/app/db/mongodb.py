from pymongo import AsyncMongoClient

from app.core.config import settings


class MongoDB:
    client: AsyncMongoClient | None = None


mongodb = MongoDB()


async def connect_to_mongo() -> None:
    mongodb.client = AsyncMongoClient(settings.MONGODB_URL)
    await mongodb.client.admin.command("ping")
    print("Connected to MongoDB")
    await create_indexes()


async def close_mongo_connection() -> None:
    if mongodb.client is not None:
        await mongodb.client.close()
        print("MongoDB connection closed")


def get_database():
    return mongodb.client[settings.DATABASE_NAME]


async def create_indexes() -> None:
    database = get_database()
    await database.users.create_index("email", unique=True)
    await database.food_entries.create_index([("user_id", 1), ("entry_date", 1)])
    await database.goals.create_index("user_id", unique=True)
    print("Indexes created")
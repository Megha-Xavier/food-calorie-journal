from datetime import datetime, timezone

from pymongo import ReturnDocument

from app.db.mongodb import get_database


def serialize_goal(document: dict) -> dict:
    return {
        "daily_calories": document["daily_calories"],
        "daily_protein": document["daily_protein"],
        "updated_at": document["updated_at"],
    }


async def get_goals(user_id: str) -> dict | None:
    database = get_database()
    return await database.goals.find_one({"user_id": user_id})


async def set_goals(user_id: str, data: dict) -> dict:
    database = get_database()
    data["updated_at"] = datetime.now(timezone.utc)
    return await database.goals.find_one_and_update(
        {"user_id": user_id},
        {"$set": data},
        upsert=True,
        return_document=ReturnDocument.AFTER,
    )
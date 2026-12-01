from datetime import datetime, timezone

from bson import ObjectId
from bson.errors import InvalidId
from pymongo import ReturnDocument

from app.db.mongodb import get_database


def to_object_id(value: str) -> ObjectId | None:
    try:
        return ObjectId(value)
    except (InvalidId, TypeError):
        return None


def serialize_food(document: dict) -> dict:
    return {
        "id": str(document["_id"]),
        "food_name": document["food_name"],
        "meal_type": document["meal_type"],
        "quantity": document["quantity"],
        "calories": document["calories"],
        "protein": document["protein"],
        "carbs": document["carbs"],
        "fats": document["fats"],
        "entry_date": document["entry_date"],
        "source": document.get("source", "manual"),
        "created_at": document["created_at"],
        "updated_at": document["updated_at"],
    }


async def create_food_entry(user_id: str, data: dict) -> dict:
    database = get_database()
    now = datetime.now(timezone.utc)
    document = {
        **data,
        "user_id": user_id,
        "source": "manual",
        "created_at": now,
        "updated_at": now,
    }
    result = await database.food_entries.insert_one(document)
    document["_id"] = result.inserted_id
    return document


async def list_food_entries(
    user_id: str,
    entry_date: str | None,
    meal_type: str | None,
    page: int,
    limit: int,
) -> tuple[list[dict], int]:
    database = get_database()

    query: dict = {"user_id": user_id}
    if entry_date:
        query["entry_date"] = entry_date
    if meal_type:
        query["meal_type"] = meal_type

    cursor = (
        database.food_entries.find(query)
        .sort([("entry_date", -1), ("created_at", -1)])
        .skip((page - 1) * limit)
        .limit(limit)
    )
    items = await cursor.to_list(length=limit)
    total = await database.food_entries.count_documents(query)
    return items, total


async def get_food_entry(user_id: str, entry_id: str) -> dict | None:
    object_id = to_object_id(entry_id)
    if object_id is None:
        return None
    database = get_database()
    return await database.food_entries.find_one(
        {"_id": object_id, "user_id": user_id}
    )


async def update_food_entry(user_id: str, entry_id: str, data: dict) -> dict | None:
    object_id = to_object_id(entry_id)
    if object_id is None:
        return None
    database = get_database()
    data["updated_at"] = datetime.now(timezone.utc)
    return await database.food_entries.find_one_and_update(
        {"_id": object_id, "user_id": user_id},
        {"$set": data},
        return_document=ReturnDocument.AFTER,
    )


async def delete_food_entry(user_id: str, entry_id: str) -> bool:
    object_id = to_object_id(entry_id)
    if object_id is None:
        return False
    database = get_database()
    result = await database.food_entries.delete_one(
        {"_id": object_id, "user_id": user_id}
    )
    return result.deleted_count == 1
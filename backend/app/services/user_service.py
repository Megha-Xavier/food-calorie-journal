from datetime import datetime, timezone

from bson import ObjectId
from bson.errors import InvalidId
from pymongo.errors import DuplicateKeyError

from app.core.security import hash_password
from app.db.mongodb import get_database


class EmailAlreadyExistsError(Exception):
    pass


def serialize_user(document: dict) -> dict:
    return {
        "id": str(document["_id"]),
        "name": document["name"],
        "email": document["email"],
        "created_at": document["created_at"],
    }


async def get_user_by_email(email: str) -> dict | None:
    database = get_database()
    return await database.users.find_one({"email": email.lower()})


async def get_user_by_id(user_id: str) -> dict | None:
    try:
        object_id = ObjectId(user_id)
    except (InvalidId, TypeError):
        return None
    database = get_database()
    return await database.users.find_one({"_id": object_id})


async def create_user(name: str, email: str, password: str) -> dict:
    database = get_database()
    document = {
        "name": name.strip(),
        "email": email.lower(),
        "hashed_password": hash_password(password),
        "created_at": datetime.now(timezone.utc),
    }
    try:
        result = await database.users.insert_one(document)
    except DuplicateKeyError:
        raise EmailAlreadyExistsError()
    document["_id"] = result.inserted_id
    return document
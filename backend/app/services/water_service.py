from pymongo import ReturnDocument
from app.db.mongodb import get_database

WATER_GOAL_GLASSES = 8      # 1 glass = 250 ml
MAX_GLASSES = 30

async def get_water(user_id: str, day: str) -> dict:
    doc = await get_database().water.find_one({"user_id": user_id, "date": day})
    return {"date": day, "glasses": doc["glasses"] if doc else 0, "goal": WATER_GOAL_GLASSES}

async def add_water(user_id: str, day: str, delta: int) -> dict:
    database = get_database()
    doc = await database.water.find_one_and_update(
        {"user_id": user_id, "date": day},
        {"$inc": {"glasses": delta}},
        upsert=True,
        return_document=ReturnDocument.AFTER,
    )
    glasses = min(max(doc["glasses"], 0), MAX_GLASSES)     # 0-nu thazhe / 30-nu mukalil pokaruthu
    if glasses != doc["glasses"]:
        await database.water.update_one({"_id": doc["_id"]}, {"$set": {"glasses": glasses}})
    return {"date": day, "glasses": glasses, "goal": WATER_GOAL_GLASSES}
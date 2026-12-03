from datetime import date, timedelta
from app.db.mongodb import get_database

async def upsert_weight(user_id: str, day: str, weight_kg: float) -> None:
    # oru divasam oru entry mathram: veendum save cheythaal update aakum
    await get_database().weights.update_one(
        {"user_id": user_id, "date": day},
        {"$set": {"weight_kg": weight_kg}},
        upsert=True,
    )

async def list_weights(user_id: str, days: int) -> dict:
    start = (date.today() - timedelta(days=days)).isoformat()
    cursor = get_database().weights.find({"user_id": user_id, "date": {"$gte": start}}).sort("date", 1)
    entries = [{"date": d["date"], "weight_kg": d["weight_kg"]} async for d in cursor]

    summary = None
    if entries:
        first, latest = entries[0]["weight_kg"], entries[-1]["weight_kg"]
        summary = {"latest": latest, "start": first, "change_kg": round(latest - first, 1)}
    return {"entries": entries, "summary": summary}

async def delete_weight(user_id: str, day: str) -> bool:
    res = await get_database().weights.delete_one({"user_id": user_id, "date": day})
    return res.deleted_count > 0
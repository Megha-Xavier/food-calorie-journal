from app.db.mongodb import get_database
from app.services.goal_service import get_goals

MEAL_TYPES = ["breakfast", "lunch", "dinner", "snack"]
NUTRIENT_KEYS = ["calories", "protein", "carbs", "fats"]

GROUP_SUMS = {
    "calories": {"$sum": "$calories"},
    "protein": {"$sum": "$protein"},
    "carbs": {"$sum": "$carbs"},
    "fats": {"$sum": "$fats"},
    "entries": {"$sum": 1},
}


def empty_totals() -> dict:
    return {"calories": 0.0, "protein": 0.0, "carbs": 0.0, "fats": 0.0, "entries": 0}


def round_totals(totals: dict) -> dict:
    rounded = {key: round(totals[key], 1) for key in NUTRIENT_KEYS}
    rounded["entries"] = totals["entries"]
    return rounded


async def get_daily_summary(user_id: str, entry_date: str) -> dict:
    database = get_database()

    pipeline = [
        {"$match": {"user_id": user_id, "entry_date": entry_date}},
        {"$group": {"_id": "$meal_type", **GROUP_SUMS}},
    ]
    cursor = await database.food_entries.aggregate(pipeline)
    rows = await cursor.to_list()

    meals = {meal: empty_totals() for meal in MEAL_TYPES}
    totals = empty_totals()

    for row in rows:
        meal = row["_id"]
        if meal not in meals:
            continue
        for key in NUTRIENT_KEYS + ["entries"]:
            meals[meal][key] = row[key]
            totals[key] += row[key]

    totals = round_totals(totals)
    meals = {meal: round_totals(values) for meal, values in meals.items()}

    goals = await get_goals(user_id)
    goal_snapshot = None
    progress = None

    if goals is not None:
        goal_snapshot = {
            "daily_calories": goals["daily_calories"],
            "daily_protein": goals["daily_protein"],
        }
        progress = {
            "calories_percent": round(
                totals["calories"] / goals["daily_calories"] * 100, 1
            ),
            "protein_percent": round(
                totals["protein"] / goals["daily_protein"] * 100, 1
            ),
            "calories_remaining": round(
                goals["daily_calories"] - totals["calories"], 1
            ),
            "protein_remaining": round(goals["daily_protein"] - totals["protein"], 1),
        }

    return {
        "entry_date": entry_date,
        "totals": totals,
        "meals": meals,
        "goals": goal_snapshot,
        "progress": progress,
    }


async def get_history(
    user_id: str,
    start_date: str | None,
    end_date: str | None,
    limit: int,
) -> list[dict]:
    database = get_database()

    match: dict = {"user_id": user_id}
    date_filter: dict = {}
    if start_date:
        date_filter["$gte"] = start_date
    if end_date:
        date_filter["$lte"] = end_date
    if date_filter:
        match["entry_date"] = date_filter

    pipeline = [
        {"$match": match},
        {"$group": {"_id": "$entry_date", **GROUP_SUMS}},
        {"$sort": {"_id": -1}},
        {"$limit": limit},
    ]
    cursor = await database.food_entries.aggregate(pipeline)
    rows = await cursor.to_list()

    return [{"entry_date": row["_id"], **round_totals(row), "entries": row["entries"]} for row in rows]
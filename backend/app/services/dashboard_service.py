from datetime import date, timedelta

from app.db.mongodb import get_database
from app.services.goal_service import get_goals
from app.services.summary_service import GROUP_SUMS, empty_totals, round_totals

CALORIES_PER_GRAM = {"protein": 4, "carbs": 4, "fats": 9}


def date_range_match(user_id: str, start_date: date, end_date: date) -> dict:
    return {
        "user_id": user_id,
        "entry_date": {
            "$gte": start_date.isoformat(),
            "$lte": end_date.isoformat(),
        },
    }


async def get_goal_snapshot(user_id: str) -> dict | None:
    goals = await get_goals(user_id)
    if goals is None:
        return None
    return {
        "daily_calories": goals["daily_calories"],
        "daily_protein": goals["daily_protein"],
    }


async def build_daily_series(
    user_id: str, end_date: date, days: int
) -> tuple[date, list[dict]]:
    database = get_database()
    start_date = end_date - timedelta(days=days - 1)

    pipeline = [
        {"$match": date_range_match(user_id, start_date, end_date)},
        {"$group": {"_id": "$entry_date", **GROUP_SUMS}},
    ]
    cursor = await database.food_entries.aggregate(pipeline)
    rows = await cursor.to_list()
    totals_by_date = {row["_id"]: round_totals(row) for row in rows}

    items = []
    for offset in range(days):
        current = (start_date + timedelta(days=offset)).isoformat()
        totals = totals_by_date.get(current, empty_totals())
        items.append({"entry_date": current, **totals})

    return start_date, items


async def get_trend(user_id: str, end_date: date, days: int) -> dict:
    start_date, items = await build_daily_series(user_id, end_date, days)
    return {
        "start_date": start_date,
        "end_date": end_date,
        "days": days,
        "items": items,
        "goals": await get_goal_snapshot(user_id),
    }


async def get_macro_split(user_id: str, start_date: date, end_date: date) -> dict:
    database = get_database()

    pipeline = [
        {"$match": date_range_match(user_id, start_date, end_date)},
        {
            "$group": {
                "_id": None,
                "protein": {"$sum": "$protein"},
                "carbs": {"$sum": "$carbs"},
                "fats": {"$sum": "$fats"},
            }
        },
    ]
    cursor = await database.food_entries.aggregate(pipeline)
    rows = await cursor.to_list()

    grams = {key: 0.0 for key in CALORIES_PER_GRAM}
    if rows:
        for key in CALORIES_PER_GRAM:
            grams[key] = rows[0][key]

    calories = {key: grams[key] * CALORIES_PER_GRAM[key] for key in CALORIES_PER_GRAM}
    total = sum(calories.values())

    result = {}
    for key in CALORIES_PER_GRAM:
        result[key] = {
            "grams": round(grams[key], 1),
            "calories": round(calories[key], 1),
            "percent": round(calories[key] / total * 100, 1) if total > 0 else 0.0,
        }

    return {
        "start_date": start_date,
        "end_date": end_date,
        **result,
        "total_macro_calories": round(total, 1),
    }


async def get_goal_progress(user_id: str, end_date: date, days: int) -> dict:
    start_date, items = await build_daily_series(user_id, end_date, days)

    logged = [item for item in items if item["entries"] > 0]
    days_logged = len(logged)

    if days_logged > 0:
        average_calories = round(sum(i["calories"] for i in logged) / days_logged, 1)
        average_protein = round(sum(i["protein"] for i in logged) / days_logged, 1)
    else:
        average_calories = 0.0
        average_protein = 0.0

    goals = await get_goal_snapshot(user_id)
    calories_met = None
    protein_met = None
    if goals is not None:
        calories_met = sum(1 for i in logged if i["calories"] <= goals["daily_calories"])
        protein_met = sum(1 for i in logged if i["protein"] >= goals["daily_protein"])

    return {
        "start_date": start_date,
        "end_date": end_date,
        "days": days,
        "days_logged": days_logged,
        "average_calories": average_calories,
        "average_protein": average_protein,
        "goals": goals,
        "calories_goal_days_met": calories_met,
        "protein_goal_days_met": protein_met,
    }
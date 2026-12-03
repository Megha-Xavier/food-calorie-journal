from datetime import date, timedelta
from app.db.mongodb import get_database


def compute_streak(dates: set[str], today: date) -> dict:
    """Pure logic (DB illa), athinaal test cheyyaan easy."""
    # Current streak: innu log cheythittillenkil ennale thottu ennum (grace)
    day = today if today.isoformat() in dates else today - timedelta(days=1)
    current = 0
    while day.isoformat() in dates:
        current += 1
        day -= timedelta(days=1)

    # Longest streak
    longest, run, prev = 0, 0, None
    for d in sorted(date.fromisoformat(x) for x in dates):
        run = run + 1 if prev and (d - prev).days == 1 else 1
        longest = max(longest, run)
        prev = d

    return {"current": current, "longest": longest,
            "logged_today": today.isoformat() in dates}

async def get_streak(user_id: str, today: date) -> dict:
    dates = await get_database().food_entries.distinct(
        "entry_date", {"user_id": user_id}
    )
    return compute_streak({str(d) for d in dates}, today)
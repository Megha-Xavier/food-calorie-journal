from datetime import date
from fastapi import APIRouter, Depends, HTTPException
from app.core.dependencies import get_current_user
from app.services import streak_service

router = APIRouter(prefix="/streak", tags=["streak"])

@router.get("")
async def read_streak(today: str | None = None, user=Depends(get_current_user)):
    # frontend ayakkunna local date use cheyyunnu (server UTC aanu, timezone problem ozhivakkaan)
    try:
        day = date.fromisoformat(today) if today else date.today()
    except ValueError:
        raise HTTPException(400, "today must be YYYY-MM-DD")
    return await streak_service.get_streak(str(user["_id"]), day)
from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.core.dependencies import get_current_user
from app.schemas.summary import DailySummaryResponse, HistoryResponse
from app.services.summary_service import get_daily_summary, get_history

router = APIRouter(tags=["Summary & History"])


@router.get("/summary", response_model=DailySummaryResponse)
async def daily_summary(
    entry_date: date, current_user: dict = Depends(get_current_user)
):
    return await get_daily_summary(str(current_user["_id"]), entry_date.isoformat())


@router.get("/history", response_model=HistoryResponse)
async def history(
    start_date: date | None = None,
    end_date: date | None = None,
    limit: int = Query(30, ge=1, le=365),
    current_user: dict = Depends(get_current_user),
):
    if start_date and end_date and start_date > end_date:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="start_date must be on or before end_date",
        )

    items = await get_history(
        user_id=str(current_user["_id"]),
        start_date=start_date.isoformat() if start_date else None,
        end_date=end_date.isoformat() if end_date else None,
        limit=limit,
    )
    return {"items": items, "total_days": len(items)}
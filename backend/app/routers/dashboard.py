from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.core.dependencies import get_current_user
from app.schemas.dashboard import (
    GoalProgressResponse,
    MacroSplitResponse,
    TrendResponse,
)
from app.services.dashboard_service import (
    get_goal_progress,
    get_macro_split,
    get_trend,
)

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

MAX_RANGE_DAYS = 366


@router.get("/trend", response_model=TrendResponse)
async def trend(
    end_date: date,
    days: int = Query(7, ge=1, le=90),
    current_user: dict = Depends(get_current_user),
):
    return await get_trend(str(current_user["_id"]), end_date, days)


@router.get("/macros", response_model=MacroSplitResponse)
async def macros(
    start_date: date,
    end_date: date,
    current_user: dict = Depends(get_current_user),
):
    if start_date > end_date:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="start_date must be on or before end_date",
        )
    if (end_date - start_date).days + 1 > MAX_RANGE_DAYS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Date range cannot be more than {MAX_RANGE_DAYS} days",
        )
    return await get_macro_split(str(current_user["_id"]), start_date, end_date)


@router.get("/goal-progress", response_model=GoalProgressResponse)
async def goal_progress(
    end_date: date,
    days: int = Query(7, ge=1, le=90),
    current_user: dict = Depends(get_current_user),
):
    return await get_goal_progress(str(current_user["_id"]), end_date, days)
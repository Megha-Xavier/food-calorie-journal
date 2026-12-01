from fastapi import APIRouter, Depends, HTTPException, status

from app.core.dependencies import get_current_user
from app.schemas.goal import GoalResponse, GoalUpdate
from app.services.goal_service import get_goals, serialize_goal, set_goals

router = APIRouter(prefix="/goals", tags=["Goals"])


@router.get("", response_model=GoalResponse)
async def read_goals(current_user: dict = Depends(get_current_user)):
    goals = await get_goals(str(current_user["_id"]))
    if goals is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Goals not set yet",
        )
    return serialize_goal(goals)


@router.put("", response_model=GoalResponse)
async def save_goals(
    payload: GoalUpdate, current_user: dict = Depends(get_current_user)
):
    goals = await set_goals(str(current_user["_id"]), payload.model_dump())
    return serialize_goal(goals)
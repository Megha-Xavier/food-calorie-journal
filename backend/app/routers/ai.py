from fastapi import APIRouter, Depends, HTTPException, status

from app.core.dependencies import get_current_user
from app.schemas.ai import (
    AIConfirmRequest,
    AIConfirmResponse,
    AnalyzeRequest,
    AnalyzeResponse,
)
from app.services.ai_service import AIError, analyze_food, save_ai_entries
from app.services.food_service import serialize_food

router = APIRouter(prefix="/ai", tags=["AI Food Analysis"])


@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze(
    payload: AnalyzeRequest, current_user: dict = Depends(get_current_user)
):
    try:
        return await analyze_food(str(current_user["_id"]), payload.description)
    except AIError as error:
        raise HTTPException(status_code=error.status_code, detail=error.message)


@router.post(
    "/confirm", response_model=AIConfirmResponse, status_code=status.HTTP_201_CREATED
)
async def confirm(
    payload: AIConfirmRequest, current_user: dict = Depends(get_current_user)
):
    documents = await save_ai_entries(
        user_id=str(current_user["_id"]),
        meal_type=payload.meal_type.value,
        entry_date=payload.entry_date.isoformat(),
        items=[item.model_dump() for item in payload.items],
    )
    items = [serialize_food(document) for document in documents]
    return {"items": items, "total": len(items)}
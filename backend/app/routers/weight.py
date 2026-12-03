from fastapi import APIRouter, Depends, HTTPException, Query
from app.core.dependencies import get_current_user
from app.schemas.weight import WeightIn
from app.services import weight_service

router = APIRouter(prefix="/weight", tags=["weight"])

@router.post("", status_code=201)
async def save_weight(body: WeightIn, user=Depends(get_current_user)):
    await weight_service.upsert_weight(str(user["_id"]), body.date, body.weight_kg)
    return {"saved": True}

@router.get("")
async def get_weights(days: int = Query(90, ge=7, le=365), user=Depends(get_current_user)):
    return await weight_service.list_weights(str(user["_id"]), days)

@router.delete("/{day}")
async def remove_weight(day: str, user=Depends(get_current_user)):
    if not await weight_service.delete_weight(str(user["_id"]), day):
        raise HTTPException(404, "No entry for that date")
    return {"deleted": True}
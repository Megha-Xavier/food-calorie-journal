from fastapi import APIRouter, Depends, Query
from app.core.dependencies import get_current_user
from app.schemas.water import WaterAdd
from app.services import water_service

router = APIRouter(prefix="/water", tags=["water"])

@router.get("")
async def read_water(date: str = Query(pattern=r"^\d{4}-\d{2}-\d{2}$"),
                     user=Depends(get_current_user)):
    return await water_service.get_water(str(user["_id"]), date)

@router.post("/add")
async def add_water(body: WaterAdd, user=Depends(get_current_user)):
    return await water_service.add_water(str(user["_id"]), body.date, body.delta)
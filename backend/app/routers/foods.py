from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status

from app.core.dependencies import get_current_user
from app.schemas.food import (
    FoodEntryCreate,
    FoodEntryPatch,
    FoodEntryResponse,
    FoodEntryUpdate,
    FoodListResponse,
    MealType,
)
from app.services.food_service import (
    create_food_entry,
    delete_food_entry,
    get_food_entry,
    list_food_entries,
    serialize_food,
    update_food_entry,
)

router = APIRouter(prefix="/foods", tags=["Food Entries"])

NOT_FOUND = HTTPException(
    status_code=status.HTTP_404_NOT_FOUND, detail="Food entry not found"
)


@router.post("", response_model=FoodEntryResponse, status_code=status.HTTP_201_CREATED)
async def add_food_entry(
    payload: FoodEntryCreate, current_user: dict = Depends(get_current_user)
):
    data = payload.model_dump(mode="json")
    document = await create_food_entry(str(current_user["_id"]), data)
    return serialize_food(document)


@router.get("", response_model=FoodListResponse)
async def get_food_entries(
    entry_date: date | None = None,
    meal_type: MealType | None = None,
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    current_user: dict = Depends(get_current_user),
):
    items, total = await list_food_entries(
        user_id=str(current_user["_id"]),
        entry_date=entry_date.isoformat() if entry_date else None,
        meal_type=meal_type.value if meal_type else None,
        page=page,
        limit=limit,
    )
    return {
        "items": [serialize_food(item) for item in items],
        "total": total,
        "page": page,
        "limit": limit,
    }


@router.get("/{entry_id}", response_model=FoodEntryResponse)
async def get_one_food_entry(
    entry_id: str, current_user: dict = Depends(get_current_user)
):
    document = await get_food_entry(str(current_user["_id"]), entry_id)
    if document is None:
        raise NOT_FOUND
    return serialize_food(document)


@router.put("/{entry_id}", response_model=FoodEntryResponse)
async def replace_food_entry(
    entry_id: str,
    payload: FoodEntryUpdate,
    current_user: dict = Depends(get_current_user),
):
    data = payload.model_dump(mode="json")
    document = await update_food_entry(str(current_user["_id"]), entry_id, data)
    if document is None:
        raise NOT_FOUND
    return serialize_food(document)


@router.patch("/{entry_id}", response_model=FoodEntryResponse)
async def patch_food_entry(
    entry_id: str,
    payload: FoodEntryPatch,
    current_user: dict = Depends(get_current_user),
):
    data = payload.model_dump(mode="json", exclude_unset=True)
    data = {key: value for key, value in data.items() if value is not None}

    if not data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No fields provided to update",
        )

    document = await update_food_entry(str(current_user["_id"]), entry_id, data)
    if document is None:
        raise NOT_FOUND
    return serialize_food(document)


@router.delete("/{entry_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_food_entry(
    entry_id: str, current_user: dict = Depends(get_current_user)
):
    deleted = await delete_food_entry(str(current_user["_id"]), entry_id)
    if not deleted:
        raise NOT_FOUND
    return Response(status_code=status.HTTP_204_NO_CONTENT)
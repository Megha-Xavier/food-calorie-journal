from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status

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
MAX_IMAGE_BYTES = 5 * 1024 * 1024
ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp"}


@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze(
    payload: AnalyzeRequest, current_user: dict = Depends(get_current_user)
):
    try:
        return await analyze_food(str(current_user["_id"]), payload.description)
    except AIError as error:
        raise HTTPException(status_code=error.status_code, detail=error.message)


@router.post("/analyze-input", response_model=AnalyzeResponse)
async def analyze_input(
    description: str = Form(default="", max_length=500),
    image: UploadFile | None = File(default=None),
    current_user: dict = Depends(get_current_user),
):
    description = description.strip()
    if description and len(description) < 3 and image is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail="Description must be at least 3 characters.",
        )
    if not description and image is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail="Provide a food description, an image, or both.",
        )

    image_bytes = None
    if image is not None:
        if image.content_type not in ALLOWED_IMAGE_TYPES:
            raise HTTPException(
                status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
                detail="Upload a JPEG, PNG, or WebP image.",
            )
        image_bytes = await image.read(MAX_IMAGE_BYTES + 1)
        await image.close()
        if len(image_bytes) > MAX_IMAGE_BYTES:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail="Image must be 5 MB or smaller.",
            )
        if not image_bytes:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                detail="The uploaded image is empty.",
            )

    try:
        return await analyze_food(
            str(current_user["_id"]), description, image_bytes
        )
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
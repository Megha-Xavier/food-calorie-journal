from fastapi import APIRouter, Depends, HTTPException, status

from app.core.dependencies import get_current_user
from app.core.security import create_access_token, verify_password
from app.schemas.user import TokenResponse, UserLogin, UserRegister, UserResponse
from app.services.user_service import (
    EmailAlreadyExistsError,
    create_user,
    get_user_by_email,
    serialize_user,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post(
    "/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED
)
async def register(payload: UserRegister):
    try:
        user = await create_user(payload.name, payload.email, payload.password)
    except EmailAlreadyExistsError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered",
        )
    return serialize_user(user)


@router.post("/login", response_model=TokenResponse)
async def login(payload: UserLogin):
    user = await get_user_by_email(payload.email)

    if user is None or not verify_password(payload.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = create_access_token(str(user["_id"]))
    return {"access_token": token, "token_type": "bearer", "user": serialize_user(user)}


@router.get("/me", response_model=UserResponse)
async def read_current_user(current_user: dict = Depends(get_current_user)):
    return serialize_user(current_user)
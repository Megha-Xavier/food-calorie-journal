from datetime import date, datetime
from enum import Enum

from pydantic import BaseModel, ConfigDict, Field


class MealType(str, Enum):
    breakfast = "breakfast"
    lunch = "lunch"
    dinner = "dinner"
    snack = "snack"


class FoodEntryCreate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    food_name: str = Field(min_length=1, max_length=100)
    meal_type: MealType
    quantity: str = Field(min_length=1, max_length=50)
    calories: float = Field(ge=0, le=10000)
    protein: float = Field(ge=0, le=1000)
    carbs: float = Field(ge=0, le=1000)
    fats: float = Field(ge=0, le=1000)
    entry_date: date


class FoodEntryUpdate(FoodEntryCreate):
    """PUT: Create-inte athe fields, ellaam nirbandham."""


class FoodEntryPatch(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    food_name: str | None = Field(default=None, min_length=1, max_length=100)
    meal_type: MealType | None = None
    quantity: str | None = Field(default=None, min_length=1, max_length=50)
    calories: float | None = Field(default=None, ge=0, le=10000)
    protein: float | None = Field(default=None, ge=0, le=1000)
    carbs: float | None = Field(default=None, ge=0, le=1000)
    fats: float | None = Field(default=None, ge=0, le=1000)
    entry_date: date | None = None


class FoodEntryResponse(BaseModel):
    id: str
    food_name: str
    meal_type: MealType
    quantity: str
    calories: float
    protein: float
    carbs: float
    fats: float
    entry_date: date
    source: str
    created_at: datetime
    updated_at: datetime


class FoodListResponse(BaseModel):
    items: list[FoodEntryResponse]
    total: int
    page: int
    limit: int
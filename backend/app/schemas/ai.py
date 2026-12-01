from datetime import date

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.food import FoodEntryResponse, MealType


class AnalyzeRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    description: str = Field(min_length=3, max_length=300)


class AIFoodItem(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    food_name: str = Field(min_length=1, max_length=100)
    quantity: str = Field(min_length=1, max_length=50)
    calories: float = Field(ge=0, le=10000)
    protein: float = Field(ge=0, le=1000)
    carbs: float = Field(ge=0, le=1000)
    fats: float = Field(ge=0, le=1000)


class AIRawResult(BaseModel):
    """AI thirichu tharunna shape. Ithu validate cheythittu mathram upayogikkum."""

    is_food: bool
    items: list[AIFoodItem] = Field(default_factory=list, max_length=10)
    notes: str = ""


class AITotals(BaseModel):
    calories: float
    protein: float
    carbs: float
    fats: float


class AnalyzeResponse(BaseModel):
    items: list[AIFoodItem]
    totals: AITotals
    notes: str
    model: str
    approximate: bool = True


class AIConfirmRequest(BaseModel):
    meal_type: MealType
    entry_date: date
    items: list[AIFoodItem] = Field(min_length=1, max_length=10)


class AIConfirmResponse(BaseModel):
    items: list[FoodEntryResponse]
    total: int
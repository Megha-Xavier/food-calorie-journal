from datetime import datetime

from pydantic import BaseModel, Field


class GoalUpdate(BaseModel):
    daily_calories: float = Field(gt=0, le=10000)
    daily_protein: float = Field(gt=0, le=1000)


class GoalResponse(BaseModel):
    daily_calories: float
    daily_protein: float
    updated_at: datetime
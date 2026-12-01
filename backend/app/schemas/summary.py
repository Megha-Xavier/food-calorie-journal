from datetime import date

from pydantic import BaseModel


class NutritionTotals(BaseModel):
    calories: float
    protein: float
    carbs: float
    fats: float
    entries: int


class GoalSnapshot(BaseModel):
    daily_calories: float
    daily_protein: float


class ProgressInfo(BaseModel):
    calories_percent: float
    protein_percent: float
    calories_remaining: float
    protein_remaining: float


class DailySummaryResponse(BaseModel):
    entry_date: date
    totals: NutritionTotals
    meals: dict[str, NutritionTotals]
    goals: GoalSnapshot | None
    progress: ProgressInfo | None


class HistoryItem(NutritionTotals):
    entry_date: date


class HistoryResponse(BaseModel):
    items: list[HistoryItem]
    total_days: int
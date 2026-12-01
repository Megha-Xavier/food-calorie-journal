from datetime import date

from pydantic import BaseModel

from app.schemas.summary import GoalSnapshot, HistoryItem


class TrendResponse(BaseModel):
    start_date: date
    end_date: date
    days: int
    items: list[HistoryItem]
    goals: GoalSnapshot | None


class MacroItem(BaseModel):
    grams: float
    calories: float
    percent: float


class MacroSplitResponse(BaseModel):
    start_date: date
    end_date: date
    protein: MacroItem
    carbs: MacroItem
    fats: MacroItem
    total_macro_calories: float


class GoalProgressResponse(BaseModel):
    start_date: date
    end_date: date
    days: int
    days_logged: int
    average_calories: float
    average_protein: float
    goals: GoalSnapshot | None
    calories_goal_days_met: int | None
    protein_goal_days_met: int | None
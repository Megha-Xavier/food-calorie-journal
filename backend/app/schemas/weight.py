from pydantic import BaseModel, Field

class WeightIn(BaseModel):
    date: str = Field(pattern=r"^\d{4}-\d{2}-\d{2}$")
    weight_kg: float = Field(gt=20, lt=400)
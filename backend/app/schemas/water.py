from pydantic import BaseModel, Field

class WaterAdd(BaseModel):
    date: str = Field(pattern=r"^\d{4}-\d{2}-\d{2}$")
    delta: int = Field(ge=-5, le=5)      # +1 glass / -1 glass
from pydantic import BaseModel, field_validator
from datetime import date
from typing import Optional

ALL_VIBES = ["budget", "authentic", "adventure", "luxury", "foodie"]


class PlanRequest(BaseModel):
    destination: str
    start_date: date
    end_date: date
    vibes: Optional[list[str]] = None

    @field_validator("vibes", mode="before")
    @classmethod
    def default_vibes(cls, v):
        return v or list(ALL_VIBES)

    @field_validator("vibes")
    @classmethod
    def validate_vibes(cls, v):
        invalid = [vibe for vibe in v if vibe not in ALL_VIBES]
        if invalid:
            raise ValueError(f"Unknown vibes: {invalid}. Valid: {ALL_VIBES}")
        return v


class DayActivity(BaseModel):
    day: int
    activity: str
    cost_estimate: str
    why_it_fits_vibe: str


class AgentPlan(BaseModel):
    vibe: str
    destination: str
    days: list[DayActivity]
    overall_vibe_summary: str

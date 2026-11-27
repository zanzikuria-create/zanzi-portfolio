from pydantic import BaseModel, Field


class SkillCreate(BaseModel):
    name: str
    category: str = "General"
    proficiency: int | None = Field(default=None, ge=0, le=100)
    is_learning: bool = False
    sort_order: int = 0


class SkillUpdate(BaseModel):
    name: str | None = None
    category: str | None = None
    proficiency: int | None = Field(default=None, ge=0, le=100)
    is_learning: bool | None = None
    sort_order: int | None = None


class Skill(SkillCreate):
    id: str
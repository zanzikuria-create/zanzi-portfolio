from datetime import date

from pydantic import BaseModel


class AchievementCreate(BaseModel):
    title: str
    description: str = ""
    category: str = "Achievement"
    achieved_on: date | None = None
    image_url: str | None = None
    evidence_url: str | None = None
    is_featured: bool = False
    is_published: bool = True
    sort_order: int = 0


class AchievementUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    category: str | None = None
    achieved_on: date | None = None
    image_url: str | None = None
    evidence_url: str | None = None
    is_featured: bool | None = None
    is_published: bool | None = None
    sort_order: int | None = None


class Achievement(AchievementCreate):
    id: str
from pydantic import BaseModel, Field, field_validator


class ProjectCreate(BaseModel):
    title: str
    description: str = ""
    category: str = "General"
    technologies: list[str] = Field(default_factory=list)
    image_url: str | None = None
    screenshot_urls: list[str] = Field(default_factory=list)
    project_url: str | None = None
    repository_url: str | None = None
    problem: str = ""
    objectives: list[str] = Field(default_factory=list)
    features: list[str] = Field(default_factory=list)
    process: str = ""
    is_featured: bool = False
    is_published: bool = False
    sort_order: int = 0

    @field_validator("problem", "process", mode="before")
    @classmethod
    def normalize_optional_text(cls, value):
        return "" if value is None else value


class ProjectUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    category: str | None = None
    technologies: list[str] | None = None
    image_url: str | None = None
    screenshot_urls: list[str] | None = None
    project_url: str | None = None
    repository_url: str | None = None
    problem: str | None = None
    objectives: list[str] | None = None
    features: list[str] | None = None
    process: str | None = None
    is_featured: bool | None = None
    is_published: bool | None = None
    sort_order: int | None = None


class Project(ProjectCreate):
    id: str

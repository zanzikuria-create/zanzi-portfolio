from pydantic import BaseModel, EmailStr, Field


class ProfileUpdate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    title: str
    professional_title: str = ""
    bio: str = ""
    email: EmailStr
    phone: str = ""
    location: str = ""
    profile_image_url: str | None = None
    cv_url: str | None = None
    social_links: dict[str, str] = Field(default_factory=dict)
    education: list[dict[str, str]] = Field(default_factory=list)
    experience: list[dict[str, str]] = Field(default_factory=list)
    services: list[dict[str, str]] = Field(default_factory=list)
    interests: list[str] = Field(default_factory=list)
    hobbies: list[str] = Field(default_factory=list)


class Profile(ProfileUpdate):
    id: str
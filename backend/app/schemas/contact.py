from datetime import datetime

from pydantic import BaseModel, EmailStr, Field


class ContactCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: EmailStr
    subject: str = Field(min_length=1, max_length=180)
    message: str = Field(min_length=10, max_length=8000)
    website: str = Field(default="", max_length=300)


class ContactMessageUpdate(BaseModel):
    is_read: bool | None = None
    is_replied: bool | None = None


class ContactMessage(BaseModel):
    id: str
    name: str
    email: EmailStr
    subject: str
    message: str
    is_read: bool = False
    is_replied: bool = False
    created_at: datetime
    ip_address: str | None = None
    user_agent: str | None = None
    replied_at: datetime | None = None
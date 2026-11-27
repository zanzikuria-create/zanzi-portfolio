from datetime import datetime

from pydantic import BaseModel, EmailStr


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
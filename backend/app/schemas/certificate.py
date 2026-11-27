from datetime import date

from pydantic import BaseModel


class CertificateCreate(BaseModel):
    name: str
    issuer: str
    issue_date: date | None = None
    category: str = "Professional development"
    image_url: str | None = None
    credential_url: str | None = None
    is_published: bool = True
    sort_order: int = 0


class CertificateUpdate(BaseModel):
    name: str | None = None
    issuer: str | None = None
    issue_date: date | None = None
    category: str | None = None
    image_url: str | None = None
    credential_url: str | None = None
    is_published: bool | None = None
    sort_order: int | None = None


class Certificate(CertificateCreate):
    id: str
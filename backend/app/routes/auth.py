from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr, SecretStr
from supabase import create_client

from app.database.config import settings

router = APIRouter()


class LoginRequest(BaseModel):
    email: EmailStr
    password: SecretStr


@router.post("/login")
def login(payload: LoginRequest) -> dict[str, str | int]:
    email = str(payload.email).lower()
    if email not in settings.allowed_admin_emails:
        raise HTTPException(status_code=403, detail="Administrator access required")
    if not settings.supabase_url or not settings.supabase_anon_key:
        raise HTTPException(status_code=503, detail="Authentication is not configured")

    try:
        client = create_client(settings.supabase_url, settings.supabase_anon_key)
        response = client.auth.sign_in_with_password(
            {"email": email, "password": payload.password.get_secret_value()}
        )
    except Exception as error:
        raise HTTPException(status_code=401, detail="Email or password is incorrect") from error

    session = response.session
    if session is None:
        raise HTTPException(status_code=401, detail="Email or password is incorrect")
    return {
        "access_token": session.access_token,
        "refresh_token": session.refresh_token,
        "expires_in": session.expires_in or 3600,
        "token_type": "bearer",
    }
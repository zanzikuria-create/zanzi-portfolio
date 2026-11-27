from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from supabase import Client

from app.database.config import settings
from app.database.connection import get_supabase_client

bearer_scheme = HTTPBearer(auto_error=False)


def get_database() -> Client:
	return get_supabase_client()


def require_admin(
	credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
) -> dict[str, str]:
	if credentials is None:
		raise HTTPException(status_code=401, detail="Authentication required")

	try:
		client = get_supabase_client()
		user = client.auth.get_user(credentials.credentials).user
	except HTTPException:
		raise
	except Exception as error:
		raise HTTPException(status_code=401, detail="Invalid or expired session") from error

	email = (user.email or "").lower() if user else ""
	if not email or email not in settings.allowed_admin_emails:
		raise HTTPException(status_code=403, detail="Administrator access required")
	return {"id": user.id, "email": email}
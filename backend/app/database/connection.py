from functools import lru_cache

from fastapi import HTTPException
from supabase import Client, create_client

from app.database.config import settings


@lru_cache(maxsize=1)
def get_supabase_client() -> Client:
	if not settings.supabase_url or not settings.supabase_service_role_key:
		raise HTTPException(status_code=503, detail="Database service is not configured")
	return create_client(settings.supabase_url, settings.supabase_service_role_key)
from typing import Any

from fastapi import HTTPException
from supabase import Client

PROFILE_ID = "00000000-0000-0000-0000-000000000001"


def get_profile(client: Client) -> dict[str, Any]:
	response = client.table("profiles").select("*").limit(1).execute()
	if not response.data:
		raise HTTPException(status_code=404, detail="Profile has not been configured")
	return response.data[0]


def update_profile(client: Client, values: dict[str, Any]) -> dict[str, Any]:
	response = client.table("profiles").upsert({"id": PROFILE_ID, **values}).execute()
	return response.data[0]
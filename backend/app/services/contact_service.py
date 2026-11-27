from datetime import datetime, timedelta, timezone
from typing import Any

from fastapi import HTTPException
from supabase import Client

from app.services.crud_service import delete_record, get_record, update_record

def create_message(
	client: Client,
	values: dict[str, Any],
	*,
	ip_address: str,
	user_agent: str,
) -> dict[str, Any]:
	window_start = (datetime.now(timezone.utc) - timedelta(minutes=15)).isoformat()
	recent = (
		client.table("contact_messages")
		.select("id", count="exact", head=True)
		.eq("ip_address", ip_address)
		.gte("created_at", window_start)
		.execute()
	)
	if (recent.count or 0) >= 5:
		raise HTTPException(status_code=429, detail="Too many messages. Please try again later.")

	payload = {
		**values,
		"ip_address": ip_address,
		"user_agent": user_agent[:500],
		"is_read": False,
		"is_replied": False,
	}
	response = client.table("contact_messages").insert(payload).execute()
	return response.data[0]


def list_messages(client: Client, *, is_read: bool | None = None) -> list[dict[str, Any]]:
	query = client.table("contact_messages").select("*").order("created_at", desc=True)
	if is_read is not None:
		query = query.eq("is_read", is_read)
	return query.execute().data or []


def get_message(client: Client, message_id: str) -> dict[str, Any]:
	return get_record(client, "contact_messages", message_id)


def update_message(client: Client, message_id: str, values: dict[str, Any]) -> dict[str, Any]:
	return update_record(client, "contact_messages", message_id, values)


def delete_message(client: Client, message_id: str) -> None:
	delete_record(client, "contact_messages", message_id)
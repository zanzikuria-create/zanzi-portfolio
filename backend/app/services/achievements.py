from typing import Any

from supabase import Client

from app.services.crud_service import create_record, delete_record, list_records, update_record


def list_achievements(client: Client, *, all_records: bool = False) -> list[dict[str, Any]]:
	return list_records(client, "achievements", published_only=not all_records)


def create_achievement(client: Client, values: dict[str, Any]) -> dict[str, Any]:
	return create_record(client, "achievements", values)


def update_achievement(client: Client, achievement_id: str, values: dict[str, Any]) -> dict[str, Any]:
	return update_record(client, "achievements", achievement_id, values)


def delete_achievement(client: Client, achievement_id: str) -> None:
	delete_record(client, "achievements", achievement_id)
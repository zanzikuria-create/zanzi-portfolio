from typing import Any

from supabase import Client

from app.services.crud_service import create_record, delete_record, list_records, update_record


def list_skills(client: Client) -> list[dict[str, Any]]:
	return list_records(client, "skills")


def create_skill(client: Client, values: dict[str, Any]) -> dict[str, Any]:
	return create_record(client, "skills", values)


def update_skill(client: Client, skill_id: str, values: dict[str, Any]) -> dict[str, Any]:
	return update_record(client, "skills", skill_id, values)


def delete_skill(client: Client, skill_id: str) -> None:
	delete_record(client, "skills", skill_id)
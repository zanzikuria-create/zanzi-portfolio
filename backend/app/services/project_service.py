from typing import Any

from supabase import Client

from app.services.crud_service import create_record, delete_record, get_record, list_records, update_record


def list_projects(client: Client, *, all_records: bool = False) -> list[dict[str, Any]]:
	return list_records(client, "projects", published_only=not all_records)


def get_project(client: Client, project_id: str) -> dict[str, Any]:
	return get_record(client, "projects", project_id)


def create_project(client: Client, values: dict[str, Any]) -> dict[str, Any]:
	return create_record(client, "projects", values)


def update_project(client: Client, project_id: str, values: dict[str, Any]) -> dict[str, Any]:
	return update_record(client, "projects", project_id, values)


def delete_project(client: Client, project_id: str) -> None:
	delete_record(client, "projects", project_id)
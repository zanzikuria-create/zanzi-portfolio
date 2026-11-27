from typing import Any

from supabase import Client

from app.services.crud_service import create_record, delete_record, list_records, update_record


def list_certificates(client: Client, *, all_records: bool = False) -> list[dict[str, Any]]:
	return list_records(client, "certificates", published_only=not all_records)


def create_certificate(client: Client, values: dict[str, Any]) -> dict[str, Any]:
	return create_record(client, "certificates", values)


def update_certificate(client: Client, certificate_id: str, values: dict[str, Any]) -> dict[str, Any]:
	return update_record(client, "certificates", certificate_id, values)


def delete_certificate(client: Client, certificate_id: str) -> None:
	delete_record(client, "certificates", certificate_id)
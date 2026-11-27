from typing import Any

from fastapi import HTTPException
from postgrest.exceptions import APIError
from supabase import Client


def list_records(client: Client, table: str, *, published_only: bool = False) -> list[dict[str, Any]]:
    query = client.table(table).select("*")
    if published_only:
        query = query.eq("is_published", True)
    response = query.order("sort_order").execute()
    return response.data or []


def get_record(client: Client, table: str, record_id: str) -> dict[str, Any]:
    response = client.table(table).select("*").eq("id", record_id).maybe_single().execute()
    if not response.data:
        raise HTTPException(status_code=404, detail=f"{table.rstrip('s').title()} not found")
    return response.data


def create_record(client: Client, table: str, values: dict[str, Any]) -> dict[str, Any]:
    try:
        response = client.table(table).insert(values).execute()
    except APIError as error:
        raise HTTPException(status_code=400, detail="The submitted record could not be saved") from error
    return response.data[0]


def update_record(client: Client, table: str, record_id: str, values: dict[str, Any]) -> dict[str, Any]:
    if not values:
        raise HTTPException(status_code=400, detail="No changes were provided")
    try:
        response = client.table(table).update(values).eq("id", record_id).execute()
    except APIError as error:
        raise HTTPException(status_code=400, detail="The submitted changes could not be saved") from error
    if not response.data:
        raise HTTPException(status_code=404, detail=f"{table.rstrip('s').title()} not found")
    return response.data[0]


def delete_record(client: Client, table: str, record_id: str) -> None:
    response = client.table(table).delete().eq("id", record_id).execute()
    if not response.data:
        raise HTTPException(status_code=404, detail=f"{table.rstrip('s').title()} not found")
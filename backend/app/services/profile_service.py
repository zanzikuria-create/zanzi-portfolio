from typing import Any

from fastapi import HTTPException
from supabase import Client

PROFILE_ID = "00000000-0000-0000-0000-000000000001"

PUBLIC_PROFILE_FIELDS = (
    "id",
    "name",
    "title",
    "professional_title",
    "bio",
    "email",
    "phone",
    "location",
    "profile_image_url",
    "cv_url",
    "social_links",
    "education",
    "experience",
    "services",
    "interests",
    "hobbies",
    "updated_at",
)

PUBLIC_PROFILE_COLUMNS = ",".join(PUBLIC_PROFILE_FIELDS)


def _filter_public_profile(profile: dict[str, Any]) -> dict[str, Any]:
    return {
        field: profile[field]
        for field in PUBLIC_PROFILE_FIELDS
        if field in profile
    }


def get_profile(client: Client) -> dict[str, Any]:
    response = (
        client.table("profiles")
        .select(PUBLIC_PROFILE_COLUMNS)
        .limit(1)
        .execute()
    )

    if not response.data:
        raise HTTPException(
            status_code=404,
            detail="Profile has not been configured",
        )

    return _filter_public_profile(response.data[0])


def update_profile(client: Client, values: dict[str, Any]) -> dict[str, Any]:
    response = (
        client.table("profiles")
        .upsert({"id": PROFILE_ID, **values})
        .select(PUBLIC_PROFILE_COLUMNS)
        .execute()
    )

    if not response.data:
        raise HTTPException(
            status_code=500,
            detail="Profile update could not be completed",
        )

    return _filter_public_profile(response.data[0])
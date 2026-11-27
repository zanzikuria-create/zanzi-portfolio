from fastapi import APIRouter, Depends
from supabase import Client

from app.dependencies import get_database, require_admin

router = APIRouter(dependencies=[Depends(require_admin)])


@router.get("/summary")
def get_summary(client: Client = Depends(get_database)) -> dict[str, object]:
    counts = {}
    for table in ("projects", "skills", "certificates", "achievements"):
        response = client.table(table).select("id", count="exact", head=True).execute()
        counts[table] = response.count or 0

    unread = client.table("contact_messages").select("id", count="exact", head=True).eq("is_read", False).execute()
    message_count = client.table("contact_messages").select("id", count="exact", head=True).execute()
    recent = client.table("contact_messages").select("id,name,email,subject,created_at,is_read").order(
        "created_at", desc=True
    ).limit(5).execute()
    recent_projects = client.table("projects").select(
        "id,title,category,image_url,is_published,created_at"
    ).order("created_at", desc=True).limit(5).execute()
    return {
        "projects": counts["projects"],
        "skills": counts["skills"],
        "certificates": counts["certificates"],
        "achievements": counts["achievements"],
        "messages": message_count.count or 0,
        "unread_messages": unread.count or 0,
        "recent_messages": recent.data or [],
        "recent_projects": recent_projects.data or [],
    }
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from supabase import Client

from app.dependencies import get_database, require_admin

router = APIRouter(dependencies=[Depends(require_admin)])
BUCKETS = {"profile-images", "project-images", "certificates", "achievement-images", "documents"}
ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp", "application/pdf"}
MAX_UPLOAD_BYTES = 8 * 1024 * 1024


@router.post("/{bucket}")
async def upload_asset(bucket: str, file: UploadFile = File(...), client: Client = Depends(get_database)):
    if bucket not in BUCKETS:
        raise HTTPException(status_code=400, detail="Unsupported storage bucket")
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=415, detail="Only JPEG, PNG, WebP, or PDF files are accepted")

    contents = await file.read(MAX_UPLOAD_BYTES + 1)
    if len(contents) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="File exceeds the 8 MB upload limit")
    suffix = (file.filename or "").rsplit(".", 1)[-1].lower()
    extension = suffix if suffix in {"jpg", "jpeg", "png", "webp", "pdf"} else "bin"
    path = f"{uuid4()}.{extension}"
    try:
        client.storage.from_(bucket).upload(
            path,
            contents,
            file_options={"content-type": file.content_type, "upsert": "false"},
        )
        public_url = client.storage.from_(bucket).get_public_url(path)
    except Exception as error:
        raise HTTPException(status_code=502, detail="File upload failed") from error
    return {"path": path, "url": public_url}
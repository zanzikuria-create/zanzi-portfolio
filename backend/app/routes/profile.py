from fastapi import APIRouter
from fastapi import Depends
from supabase import Client

from app.dependencies import get_database, require_admin
from app.schemas.profile import ProfileUpdate
from app.services.profile_service import get_profile, update_profile

router = APIRouter()


@router.get("")
def read_profile(client: Client = Depends(get_database)):
	return get_profile(client)


@router.put("", dependencies=[Depends(require_admin)])
def save_profile(payload: ProfileUpdate, client: Client = Depends(get_database)):
	return update_profile(client, payload.model_dump())
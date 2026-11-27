from fastapi import APIRouter
from fastapi import Depends
from supabase import Client

from app.dependencies import get_database, require_admin
from app.schemas.achievement import AchievementCreate, AchievementUpdate
from app.services.achievements import (
	create_achievement,
	delete_achievement,
	list_achievements as fetch_achievements,
	update_achievement,
)

router = APIRouter()


@router.get("")
def list_achievements(client: Client = Depends(get_database)):
	return fetch_achievements(client)


@router.get("/manage", dependencies=[Depends(require_admin)])
def list_all_achievements(client: Client = Depends(get_database)):
	return fetch_achievements(client, all_records=True)


@router.post("", status_code=201, dependencies=[Depends(require_admin)])
def add_achievement(payload: AchievementCreate, client: Client = Depends(get_database)):
	return create_achievement(client, payload.model_dump(mode="json"))


@router.put("/{achievement_id}", dependencies=[Depends(require_admin)])
def save_achievement(achievement_id: str, payload: AchievementUpdate, client: Client = Depends(get_database)):
	return update_achievement(client, achievement_id, payload.model_dump(mode="json", exclude_unset=True))


@router.delete("/{achievement_id}", status_code=204, dependencies=[Depends(require_admin)])
def remove_achievement(achievement_id: str, client: Client = Depends(get_database)):
	delete_achievement(client, achievement_id)
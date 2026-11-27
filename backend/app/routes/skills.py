from fastapi import APIRouter
from fastapi import Depends
from supabase import Client

from app.dependencies import get_database, require_admin
from app.schemas.skill import SkillCreate, SkillUpdate
from app.services.skill_service import create_skill, delete_skill, list_skills as fetch_skills, update_skill

router = APIRouter()


@router.get("")
def list_skills(client: Client = Depends(get_database)):
	return fetch_skills(client)


@router.post("", status_code=201, dependencies=[Depends(require_admin)])
def add_skill(payload: SkillCreate, client: Client = Depends(get_database)):
	return create_skill(client, payload.model_dump())


@router.put("/{skill_id}", dependencies=[Depends(require_admin)])
def save_skill(skill_id: str, payload: SkillUpdate, client: Client = Depends(get_database)):
	return update_skill(client, skill_id, payload.model_dump(exclude_unset=True))


@router.delete("/{skill_id}", status_code=204, dependencies=[Depends(require_admin)])
def remove_skill(skill_id: str, client: Client = Depends(get_database)):
	delete_skill(client, skill_id)
from fastapi import APIRouter
from fastapi import Depends, HTTPException
from supabase import Client

from app.dependencies import get_database, require_admin
from app.schemas.project import ProjectCreate, ProjectUpdate
from app.services.project_service import (
	create_project,
	delete_project,
	get_project,
	list_projects as fetch_projects,
	update_project,
)

router = APIRouter()


@router.get("")
def list_projects(client: Client = Depends(get_database)):
	return fetch_projects(client)


@router.get("/manage", dependencies=[Depends(require_admin)])
def list_all_projects(client: Client = Depends(get_database)):
	return fetch_projects(client, all_records=True)


@router.get("/{project_id}")
def read_project(project_id: str, client: Client = Depends(get_database)):
	project = get_project(client, project_id)
	if not project.get("is_published"):
		raise HTTPException(status_code=404, detail="Project not found")
	return project


@router.post("", status_code=201, dependencies=[Depends(require_admin)])
def add_project(payload: ProjectCreate, client: Client = Depends(get_database)):
	return create_project(client, payload.model_dump())


@router.put("/{project_id}", dependencies=[Depends(require_admin)])
def save_project(project_id: str, payload: ProjectUpdate, client: Client = Depends(get_database)):
	return update_project(client, project_id, payload.model_dump(exclude_unset=True))


@router.delete("/{project_id}", status_code=204, dependencies=[Depends(require_admin)])
def remove_project(project_id: str, client: Client = Depends(get_database)):
	delete_project(client, project_id)
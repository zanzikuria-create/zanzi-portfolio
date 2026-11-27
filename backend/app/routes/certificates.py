from fastapi import APIRouter
from fastapi import Depends
from supabase import Client

from app.dependencies import get_database, require_admin
from app.schemas.certificate import CertificateCreate, CertificateUpdate
from app.services.certificate_service import (
	create_certificate,
	delete_certificate,
	list_certificates as fetch_certificates,
	update_certificate,
)

router = APIRouter()


@router.get("")
def list_certificates(client: Client = Depends(get_database)):
	return fetch_certificates(client)


@router.get("/manage", dependencies=[Depends(require_admin)])
def list_all_certificates(client: Client = Depends(get_database)):
	return fetch_certificates(client, all_records=True)


@router.post("", status_code=201, dependencies=[Depends(require_admin)])
def add_certificate(payload: CertificateCreate, client: Client = Depends(get_database)):
	return create_certificate(client, payload.model_dump(mode="json"))


@router.put("/{certificate_id}", dependencies=[Depends(require_admin)])
def save_certificate(certificate_id: str, payload: CertificateUpdate, client: Client = Depends(get_database)):
	return update_certificate(client, certificate_id, payload.model_dump(mode="json", exclude_unset=True))


@router.delete("/{certificate_id}", status_code=204, dependencies=[Depends(require_admin)])
def remove_certificate(certificate_id: str, client: Client = Depends(get_database)):
	delete_certificate(client, certificate_id)
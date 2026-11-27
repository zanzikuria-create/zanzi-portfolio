from fastapi import APIRouter
from fastapi import BackgroundTasks, Depends, HTTPException, Request
from supabase import Client

from app.dependencies import get_database, require_admin
from app.schemas.contact import ContactCreate, ContactMessageUpdate
from app.services.contact_service import create_message
from app.services.contact_service import (
	delete_message,
	get_message,
	list_messages as fetch_messages,
	update_message as save_message,
)
from app.services.email_service import send_contact_emails

router = APIRouter()


@router.post("", status_code=201)
def submit_contact(
	payload: ContactCreate,
	request: Request,
	background_tasks: BackgroundTasks,
	client: Client = Depends(get_database),
):
	if payload.website:
		return {"message": "Thanks for reaching out. Your message has been received."}

	ip_address = request.client.host if request.client else "0.0.0.0"
	values = payload.model_dump(exclude={"website"})
	values["email"] = str(payload.email)
	try:
		create_message(
			client,
			values,
			ip_address=ip_address,
			user_agent=request.headers.get("user-agent", ""),
		)
	except HTTPException:
		raise
	except Exception as error:
		raise HTTPException(status_code=503, detail="Message service is temporarily unavailable") from error

	background_tasks.add_task(
		send_contact_emails,
		payload.name,
		str(payload.email),
		payload.subject,
		payload.message,
	)
	return {"message": "Thanks for reaching out. Your message has been received."}


@router.get("/messages", dependencies=[Depends(require_admin)])
def list_messages(
	is_read: bool | None = None,
	client: Client = Depends(get_database),
):
	return fetch_messages(client, is_read=is_read)


@router.get("/messages/{message_id}", dependencies=[Depends(require_admin)])
def read_message(message_id: str, client: Client = Depends(get_database)):
	return get_message(client, message_id)


@router.patch("/messages/{message_id}", dependencies=[Depends(require_admin)])
def update_message(
	message_id: str,
	payload: ContactMessageUpdate,
	client: Client = Depends(get_database),
):
	values = payload.model_dump(exclude_unset=True)
	if values.get("is_replied"):
		from datetime import datetime, timezone

		values["replied_at"] = datetime.now(timezone.utc).isoformat()
	elif values.get("is_replied") is False:
		values["replied_at"] = None
	return save_message(client, message_id, values)


@router.delete("/messages/{message_id}", status_code=204, dependencies=[Depends(require_admin)])
def remove_message(message_id: str, client: Client = Depends(get_database)):
	delete_message(client, message_id)
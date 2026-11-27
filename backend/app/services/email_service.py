import logging

import resend

from app.database.config import settings

logger = logging.getLogger(__name__)


def send_contact_emails(name: str, email: str, subject: str, message: str) -> None:
	if not settings.resend_api_key:
		return

	resend.api_key = settings.resend_api_key
	try:
		if settings.contact_email:
			resend.Emails.send({
				"from": settings.resend_from_email,
				"to": [settings.contact_email],
				"reply_to": email,
				"subject": f"Portfolio contact: {subject}",
				"text": f"From: {name} <{email}>\n\n{message}",
			})
		resend.Emails.send({
			"from": settings.resend_from_email,
			"to": [email],
			"subject": "Thanks for reaching out",
			"text": f"Hi {name},\n\nThanks for your message. I'll be in touch soon.",
		})
	except Exception:
		logger.exception("Contact email delivery failed")
import unittest

from pydantic import ValidationError

from app.schemas.contact import ContactCreate


class ContactApiTests(unittest.TestCase):
	def test_contact_form_validates_email_and_message(self):
		invalid_payload = {
			"name": "Visitor",
			"email": "not-an-email",
			"subject": "Hello",
			"message": "Short",
		}
		with self.assertRaises(ValidationError):
			ContactCreate.model_validate(invalid_payload)

	def test_inbox_requires_admin_session(self):
		from fastapi.testclient import TestClient
		from app.main import app

		response = TestClient(app).get("/api/contact/messages")
		self.assertEqual(response.status_code, 401)
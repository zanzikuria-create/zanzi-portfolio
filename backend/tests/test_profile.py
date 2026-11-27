import unittest
from types import SimpleNamespace
from unittest.mock import Mock

from fastapi.testclient import TestClient

from app.main import app
from app.services.profile_service import PUBLIC_PROFILE_COLUMNS, get_profile


class ProfileApiTests(unittest.TestCase):
    def test_health_endpoint(self):
        response = TestClient(app).get("/health")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"status": "ok"})

    def test_api_health_alias(self):
        response = TestClient(app).get("/api/health")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"status": "ok"})

    def test_openapi_lists_portfolio_routes(self):
        response = TestClient(app).get("/openapi.json")
        paths = response.json()["paths"]
        self.assertIn("/api/profile", paths)
        self.assertIn("/api/projects/{project_id}", paths)
        self.assertIn("/api/contact/messages/{message_id}", paths)

    def test_profile_returns_only_approved_public_fields(self):
        profile_data = {
            "id": "profile-1",
            "name": "Mildred Kuria",
            "title": "BBIT Student",
            "email": "public@example.com",
            "phone": "+254700000000",
            "bio": "Portfolio biography",
            "internal_notes": "This must never be returned",
            "private_admin_token": "secret-value",
        }

        query = Mock()
        query.select.return_value = query
        query.limit.return_value = query
        query.execute.return_value = SimpleNamespace(data=[profile_data])

        client = Mock()
        client.table.return_value = query

        result = get_profile(client)

        self.assertEqual(result["email"], "public@example.com")
        self.assertEqual(result["phone"], "+254700000000")
        self.assertEqual(result["name"], "Mildred Kuria")
        self.assertNotIn("internal_notes", result)
        self.assertNotIn("private_admin_token", result)

        client.table.assert_called_once_with("profiles")
        query.select.assert_called_once_with(PUBLIC_PROFILE_COLUMNS)
        query.limit.assert_called_once_with(1)


if __name__ == "__main__":
    unittest.main()
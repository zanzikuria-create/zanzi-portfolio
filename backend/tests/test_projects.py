import unittest

from fastapi.testclient import TestClient

from app.main import app


class ProjectApiTests(unittest.TestCase):
	def test_create_requires_admin_session(self):
		response = TestClient(app).post("/api/projects", json={"title": "Test project"})
		self.assertEqual(response.status_code, 401)
		self.assertEqual(response.json()["detail"], "Authentication required")
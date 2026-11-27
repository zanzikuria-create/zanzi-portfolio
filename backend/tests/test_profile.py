import unittest

from fastapi.testclient import TestClient

from app.main import app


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
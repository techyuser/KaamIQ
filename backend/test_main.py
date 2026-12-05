import json
import threading
import unittest
import urllib.error
import urllib.request
from http.server import HTTPServer

from main import SafetyAPIHandler


class TestKaamIQBackend(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = HTTPServer(("127.0.0.1", 0), SafetyAPIHandler)
        cls.port = cls.server.server_address[1]
        cls.base_url = f"http://127.0.0.1:{cls.port}"
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()

    def _get(self, path):
        with urllib.request.urlopen(f"{self.base_url}{path}", timeout=5) as resp:
            return resp.status, json.loads(resp.read().decode("utf-8"))

    def _post(self, path, payload):
        req = urllib.request.Request(
            f"{self.base_url}{path}",
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=15) as resp:
            return resp.status, json.loads(resp.read().decode("utf-8"))

    def test_read_root_and_api_v1(self):
        for path in ("/", "/api/v1"):
            status, data = self._get(path)
            self.assertEqual(status, 200)
            self.assertEqual(data["status"], "online")
            self.assertEqual(data["product"], "KaamIQ Safety Intelligence API")

    def test_get_knowledge(self):
        status, data = self._get("/api/v1/knowledge")
        self.assertEqual(status, 200)
        self.assertGreaterEqual(len(data), 4)
        self.assertIn("titleHi", data[0])
        self.assertIn("standards", data[0])

    def test_get_hazards(self):
        status, data = self._get("/api/v1/hazards")
        self.assertEqual(status, 200)
        self.assertGreaterEqual(len(data), 4)
        self.assertEqual(data[0]["category"], "Fall from Height")

    def test_get_and_toggle_checklists(self):
        status, data = self._get("/api/v1/checklists")
        self.assertEqual(status, 200)
        self.assertGreaterEqual(len(data), 5)

        t_status, t_data = self._post("/api/v1/checklists/toggle", {"id": "c1", "completed": True})
        self.assertEqual(t_status, 200)
        self.assertTrue(t_data["success"])
        self.assertEqual(t_data["id"], "c1")
        self.assertTrue(t_data["completed"])

    def test_evaluate_assessment_height_and_steel(self):
        status, data = self._post(
            "/api/v1/assessments/evaluate",
            {"task_description": "Working at height on scaffolding", "profession": "scaffolder", "language": "en-IN"},
        )
        self.assertEqual(status, 200)
        self.assertIn(data["risk_level"], ("CRITICAL", "HIGH", "MEDIUM", "LOW"))
        self.assertGreater(len(data["hazards"]), 0)
        self.assertGreater(len(data["preventive_controls"]), 0)

        status2, data2 = self._post(
            "/api/v1/assessments/evaluate",
            {"task_description": "mujhe heavy steel ka unloading karna hai", "profession": "rigger", "language": "hinglish"},
        )
        self.assertEqual(status2, 200)
        self.assertIn(data2["risk_level"], ("CRITICAL", "HIGH", "MEDIUM", "LOW"))
        self.assertGreater(len(data2["preventive_controls"]), 0)


if __name__ == "__main__":
    unittest.main()

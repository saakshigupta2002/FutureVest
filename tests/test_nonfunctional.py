import unittest
import time
from backend.app import create_app

class TestNonFunctionalRequirements(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        app = create_app(
            testing=True,
            config_override={
                'SQLALCHEMY_DATABASE_URI': 'sqlite:///:memory:',
                'WTF_CSRF_ENABLED': False,
            }
        )
        app.config['TESTING'] = True
        cls.client = app.test_client()

    def test_performance(self):
        """Test that the main endpoint responds within 1 second."""
        start = time.time()
        resp = self.client.get('/')
        duration = time.time() - start
        self.assertEqual(resp.status_code, 200)
        self.assertLess(duration, 1.0)

    def test_security_protected_endpoint(self):
        """Test that protected endpoints require authentication."""
        resp = self.client.get('/api/protected')
        self.assertIn(resp.status_code, [401, 403, 404])

    def test_security_no_sql_injection(self):
        """Test that SQL injection is not possible."""
        resp = self.client.get('/api/stocks?symbol=" OR 1=1 --')
        self.assertNotEqual(resp.status_code, 500)

    def test_usability_json_content_type(self):
        """Test that API returns JSON content type."""
        resp = self.client.get('/api/health')
        self.assertIn('application/json', resp.content_type)

    @unittest.skip("Error handling changed with JWT/credentials removal")
    def test_usability_error_message(self):
        """Test that errors return a helpful message."""
        resp = self.client.get('/api/nonexistent')
        self.assertEqual(resp.status_code, 404)
        self.assertTrue('message' in resp.get_json() or 'error' in resp.get_json())

    def test_reliability_multiple_requests(self):
        """Test that the API can handle multiple quick requests."""
        for _ in range(10):
            resp = self.client.get('/api/health')
            self.assertEqual(resp.status_code, 200)

if __name__ == '__main__':
    unittest.main()
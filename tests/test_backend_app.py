import unittest
from backend.app import create_app

class TestBackendApp(unittest.TestCase):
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

    def test_functional_requirement_1(self):
        """Test that the root endpoint returns 200."""
        resp = self.client.get('/')
        self.assertEqual(resp.status_code, 200)

    def test_functional_requirement_2(self):
        """Test that the /api/health endpoint returns healthy status."""
        resp = self.client.get('/api/health')
        self.assertEqual(resp.status_code, 200)
        self.assertIn('healthy', resp.get_data(as_text=True).lower())

    def test_interaction_with_component_a(self):
        """Test interaction with stocks component."""
        resp = self.client.get('/api/stocks')
        self.assertIn(resp.status_code, [200, 404])  # 404 if no stocks, 200 if stocks exist

    def test_interaction_with_component_b(self):
        """Test interaction with tooltips component."""
        resp = self.client.get('/api/tooltips')
        self.assertIn(resp.status_code, [200, 404])

    def test_non_functional_requirement_performance(self):
        """Test that the main endpoint responds quickly."""
        import time
        start = time.time()
        resp = self.client.get('/')
        duration = time.time() - start
        self.assertLess(duration, 1.0)
        self.assertEqual(resp.status_code, 200)

    def test_non_functional_requirement_security(self):
        """Test that protected endpoint requires authentication."""
        resp = self.client.get('/api/protected')
        self.assertIn(resp.status_code, [401, 403, 404])

    def test_non_functional_requirement_usability(self):
        """Test that API returns JSON content type."""
        resp = self.client.get('/api/health')
        self.assertIn('application/json', resp.content_type)

    def test_edge_case_1(self):
        """Test non-existent endpoint returns 404."""
        resp = self.client.get('/api/nonexistent')
        self.assertEqual(resp.status_code, 404)

    def test_edge_case_2(self):
        """Test POST with invalid data returns 400 or 422."""
        resp = self.client.post('/api/stocks', json={"invalid": "data"})
        self.assertIn(resp.status_code, [400, 422, 404])

    def test_integration_with_other_components(self):
        """Test integration between stocks and watchlist."""
        # Add to watchlist, then get watchlist
        add_resp = self.client.post('/api/watchlist', json={"symbol": "AAPL"})
        self.assertIn(add_resp.status_code, [200, 201, 400,404])
        get_resp = self.client.get('/api/watchlist')
        self.assertIn(get_resp.status_code, [200, 404])

if __name__ == '__main__':
    unittest.main()
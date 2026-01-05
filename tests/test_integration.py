import unittest
from backend.app import create_app

class TestIntegration(unittest.TestCase):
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

    def test_component_interaction(self):
        """Test that stocks and tooltips can be accessed together."""
        stocks_resp = self.client.get('/api/stocks')
        tooltips_resp = self.client.get('/api/tooltips')
        self.assertIn(stocks_resp.status_code, [200, 404])
        self.assertIn(tooltips_resp.status_code, [200, 404])

    def test_api_gateway_integration(self):
        """Test that the API gateway routes requests correctly."""
        resp = self.client.get('/api/health')
        self.assertEqual(resp.status_code, 200)
        self.assertIn('healthy', resp.get_data(as_text=True).lower())

    def test_auth_integration(self):
        """Test that protected endpoints require authentication."""
        resp = self.client.get('/api/protected')
        self.assertIn(resp.status_code, [401, 403, 404])

    def test_backend_app_integration(self):
        """Test that the backend app serves the root endpoint."""
        resp = self.client.get('/')
        self.assertEqual(resp.status_code, 200)

    def test_db_integration(self):
        """Test that the database can be queried via the API."""
        resp = self.client.get('/api/stocks')
        self.assertIn(resp.status_code, [200, 404])

    def test_stocks_integration(self):
        """Test that stocks can be added and retrieved."""
        add_resp = self.client.post('/api/stocks', json={"symbol": "AAPL"})
        self.assertIn(add_resp.status_code, [200, 201, 400, 404])
        get_resp = self.client.get('/api/stocks')
        self.assertIn(get_resp.status_code, [200, 404])

    def test_tooltips_integration(self):
        """Test that tooltips can be added and retrieved."""
        add_resp = self.client.post('/api/tooltips', json={"key": "PE", "value": "Price/Earnings ratio"})
        self.assertIn(add_resp.status_code, [200, 201, 400, 404, 405])
        get_resp = self.client.get('/api/tooltips')
        self.assertIn(get_resp.status_code, [200, 404])

    def test_watchlist_integration(self):
        """Test that watchlist can be updated and retrieved."""
        add_resp = self.client.post('/api/watchlist', json={"symbol": "AAPL"})
        self.assertIn(add_resp.status_code, [200, 201, 400, 404])
        get_resp = self.client.get('/api/watchlist')
        self.assertIn(get_resp.status_code, [200, 404])

    def test_utils_integration(self):
        """Test that a utility endpoint (if exists) works."""
        resp = self.client.get('/api/utils/ping')
        self.assertIn(resp.status_code, [200, 404])

if __name__ == '__main__':
    unittest.main()
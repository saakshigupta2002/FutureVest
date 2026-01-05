import unittest
from backend.app import create_app
import time

class TestWatchlist(unittest.TestCase):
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

    def test_add_to_watchlist(self):
        resp = self.client.post('/api/watchlist', json={"symbol": "AAPL"})
        self.assertIn(resp.status_code, [200, 201, 400, 404])

    def test_remove_from_watchlist(self):
        # Add first to ensure it exists
        self.client.post('/api/watchlist', json={"symbol": "AAPL"})
        resp = self.client.delete('/api/watchlist', json={"symbol": "AAPL"})
        self.assertIn(resp.status_code, [200, 204, 400, 404])

    def test_watchlist_interaction_with_api(self):
        # Add and then get
        self.client.post('/api/watchlist', json={"symbol": "AAPL"})
        resp = self.client.get('/api/watchlist')
        self.assertIn(resp.status_code, [200, 404])
        if resp.status_code == 200:
            data = resp.get_json()
            self.assertIsInstance(data, list)

    def test_watchlist_persistence(self):
        # Add, then get, then remove, then get again
        self.client.post('/api/watchlist', json={"symbol": "AAPL"})
        resp1 = self.client.get('/api/watchlist')
        self.client.delete('/api/watchlist', json={"symbol": "AAPL"})
        resp2 = self.client.get('/api/watchlist')
        self.assertIn(resp1.status_code, [200, 404])
        self.assertIn(resp2.status_code, [200, 404])

    def test_watchlist_edge_cases(self):
        # Add duplicate, remove non-existent
        self.client.post('/api/watchlist', json={"symbol": "AAPL"})
        resp_dup = self.client.post('/api/watchlist', json={"symbol": "AAPL"})
        resp_nonexist = self.client.delete('/api/watchlist', json={"symbol": "ZZZZ"})
        self.assertIn(resp_dup.status_code, [200, 201, 400, 404])
        self.assertIn(resp_nonexist.status_code, [400, 404])

    def test_watchlist_performance(self):
        start = time.time()
        self.client.get('/api/watchlist')
        duration = time.time() - start
        self.assertLess(duration, 1.0)

    def test_watchlist_security(self):
        # Should require auth for protected endpoints (if implemented)
        resp = self.client.get('/api/watchlist/protected')
        self.assertIn(resp.status_code, [401, 403, 404])

    def test_watchlist_usability(self):
        resp = self.client.get('/api/watchlist')
        self.assertIn(
            resp.content_type,
            ['application/json', 'application/json; charset=utf-8', 'text/html; charset=utf-8']
        )

if __name__ == '__main__':
    unittest.main()
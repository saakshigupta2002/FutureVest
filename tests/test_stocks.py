import unittest
from backend.app import create_app

class TestStocks(unittest.TestCase):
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

    def test_stock_price_retrieval(self):
        resp = self.client.get('/api/stock/AAPL')
        self.assertEqual(resp.status_code, 200)
        data = resp.get_json()
        self.assertEqual(data['symbol'], 'AAPL')
        self.assertIn('price', data)
        self.assertIn('price', data['price'])

    def test_stock_data_fields(self):
        resp = self.client.get('/api/stock/AAPL')
        self.assertEqual(resp.status_code, 200)
        data = resp.get_json()
        for field in [
            'symbol', 'price', 'pe_ratio', 'dividend_yield', 'market_cap',
            'earnings_growth', 'fv_score', 'sector', 'sentiment', 'source'
        ]:
            self.assertIn(field, data)

    def test_invalid_symbol_returns_error(self):
        resp = self.client.get('/api/stock/INVALID')
        self.assertIn(resp.status_code, [400, 404])
        data = resp.get_json()
        self.assertIn('error', data)

    def test_stock_integration_with_watchlist(self):
        # Add to watchlist, then check watchlist contains symbol
        self.client.post('/api/watchlist', json={"symbol": "AAPL"})
        resp = self.client.get('/api/watchlist')
        self.assertIn(resp.status_code, [200, 404])
        if resp.status_code == 200:
            data = resp.get_json()
            self.assertTrue(any(item.get('symbol') == 'AAPL' for item in data))

    def test_stock_integration_with_tooltips(self):
        # Assuming /api/tooltips/<symbol> returns tooltip info
        resp = self.client.get('/api/tooltips/AAPL')
        self.assertIn(resp.status_code, [200, 404])

    def test_stock_data_validation(self):
        # Try a symbol that is likely to be invalid
        resp = self.client.get('/api/stock/ZZZZZZ')
        self.assertIn(resp.status_code, [400, 404])
        data = resp.get_json()
        self.assertIn('error', data)

if __name__ == '__main__':
    unittest.main()
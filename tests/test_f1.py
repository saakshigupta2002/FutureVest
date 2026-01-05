import pytest
from unittest.mock import patch, MagicMock
from flask import Flask
from backend.app import create_app
from concurrent.futures import ThreadPoolExecutor

from backend.app import create_app
from backend.models import db

def setup_module(module):
    app = create_app(
        testing=True,
        config_override={
            'SQLALCHEMY_DATABASE_URI': 'sqlite:///:memory:',
            'WTF_CSRF_ENABLED': False,
        }
    )
    app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///:memory:'
    with app.app_context():
        db.create_all()

@pytest.fixture
def client():
    app = create_app(
        testing=True,
        config_override={
            'SQLALCHEMY_DATABASE_URI': 'sqlite:///:memory:',
            'WTF_CSRF_ENABLED': False,
        }
    )
    with app.app_context():
        db.create_all()
    with app.test_client() as client:
        yield client

# 1. Functionality: Test /search returns expected results for a valid query
@patch('requests.get')
def test_search_stocks_functionality(mock_get, client):
    mock_response = MagicMock()
    mock_response.status_code = 200
    mock_response.json.return_value = {
        'quotes': [
            {'symbol': 'AAPL', 'shortname': 'Apple Inc.', 'quoteType': 'EQUITY', 'exchangeDisplay': 'NASDAQ'},
            {'symbol': 'GOOG', 'shortname': 'Alphabet Inc.', 'quoteType': 'EQUITY', 'exchangeDisplay': 'NASDAQ'}
        ]
    }
    mock_get.return_value = mock_response

    resp = client.get('/api/search?query=apple')
    assert resp.status_code == 200
    data = resp.get_json()
    assert any(stock['symbol'] == 'AAPL' for stock in data)
    assert any(stock['symbol'] == 'GOOG' for stock in data)

# 2. Extensibility: Test system handles new/extra fields in API response
@patch('requests.get')
def test_search_stocks_extensibility(mock_get, client):
    mock_response = MagicMock()
    mock_response.status_code = 200
    mock_response.json.return_value = {
        'quotes': [
            {'symbol': 'AAPL', 'shortname': 'Apple Inc.', 'quoteType': 'EQUITY', 'exchangeDisplay': 'NASDAQ', 'newField': 'test'}
        ]
    }
    mock_get.return_value = mock_response

    resp = client.get('/api/search?query=apple')
    assert resp.status_code == 200
    data = resp.get_json()
    assert data[0]['symbol'] == 'AAPL'
    # The system should ignore unknown fields and not break

# 3. Scalability: Simulate multiple concurrent requests
@patch('requests.get')
def test_search_stocks_scalability(mock_get, client):
    mock_response = MagicMock()
    mock_response.status_code = 200
    mock_response.json.return_value = {
        'quotes': [
            {'symbol': 'AAPL', 'shortname': 'Apple Inc.', 'quoteType': 'EQUITY', 'exchangeDisplay': 'NASDAQ'}
        ]
    }
    mock_get.return_value = mock_response

def make_request():
    app = create_app(
        testing=True,
        config_override={
            'SQLALCHEMY_DATABASE_URI': 'sqlite:///:memory:',
            'WTF_CSRF_ENABLED': False,
        }
    )
    with app.app_context():
        db.create_all()
    with app.test_client() as thread_client:
        resp = thread_client.get('/api/search?query=apple')
        assert resp.status_code == 200
        assert resp.get_json()[0]['symbol'] == 'AAPL'

@patch('requests.get')
def test_search_stocks_scalability_concurrent(mock_get):
    mock_response = MagicMock()
    mock_response.status_code = 200
    mock_response.json.return_value = {
        'quotes': [
            {'symbol': 'AAPL', 'shortname': 'Apple Inc.', 'quoteType': 'EQUITY', 'exchangeDisplay': 'NASDAQ'}
        ]
    }
    mock_get.return_value = mock_response
    
with ThreadPoolExecutor(max_workers=10) as executor:
    futures = [executor.submit(make_request) for _ in range(10)]
    for f in futures:
        f.result()

# 4. Reliability: Simulate external API failure
@patch('requests.get')
def test_search_stocks_reliability_api_failure(mock_get, client):
    mock_response = MagicMock()
    mock_response.status_code = 500
    mock_response.json.side_effect = Exception("API failure")
    mock_get.return_value = mock_response

    resp = client.get('/api/search?query=apple')
    assert resp.status_code == 500
    assert 'error' in resp.get_json()

# 5. Edge Case: Empty query returns empty list
@patch('requests.get')
def test_search_stocks_empty_query(mock_get, client):
    mock_response = MagicMock()
    mock_response.status_code = 200
    mock_response.json.return_value = {'quotes': []}
    mock_get.return_value = mock_response

    resp = client.get('/api/search?query=')
    assert resp.status_code == 200
    assert resp.get_json() == []

# 6. Edge Case: Malformed response from external API
@patch('requests.get')
def test_search_stocks_malformed_response(mock_get, client):
    mock_response = MagicMock()
    mock_response.status_code = 200
    mock_response.json.side_effect = Exception("Malformed JSON")
    mock_get.return_value = mock_response

    resp = client.get('/api/search?query=apple')
    assert resp.status_code == 500
    assert 'error' in resp.get_json()
    
# 7. Functionality: Test /stock/<symbol> returns correct structure and fv_score calculation
@patch('backend.routes.stocks.get_quote')
@patch('backend.routes.stocks.get_overview')
def test_get_stock_functionality(mock_get_overview, mock_get_quote, client):
    # Mock the price and overview responses
    mock_get_quote.return_value = {
        'price': 150.0,
        'open': 148.0,
        'high': 151.0,
        'low': 147.5,
        'prev_close': 149.0,
        'source': 'yfinance'
    }
    mock_get_overview.return_value = {
        'PE': '30',
        'dividendYield': '0.005',
        'marketCap': '2T',
        'growth': '15',
        'sector': 'Technology',
        'source': 'yfinance'
    }

    resp = client.get('/api/stock/AAPL')
    assert resp.status_code == 200
    data = resp.get_json()
    assert data['symbol'] == 'AAPL'
    assert data['price']['price'] == 150.0
    assert data['pe_ratio'] == '30'
    assert data['earnings_growth'] == '15'
    # fv_score = round(100 / (30/15), 1) = round(100/2, 1) = 50.0
    assert data['fv_score'] == 50.0
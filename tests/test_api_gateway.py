import pytest
from backend.app import create_app

@pytest.fixture
def client():
    app = create_app(
        testing=True,
        config_override={
            'SQLALCHEMY_DATABASE_URI': 'sqlite:///:memory:',
            'WTF_CSRF_ENABLED': False,
        }
    )
    app.config['TESTING'] = True
    with app.test_client() as client:
        yield client

def test_gateway_response(client):
    resp = client.get('/api/test')
    assert resp.status_code == 200

def test_gateway_integration_with_auth(client):
    resp = client.get('/api/protected')
    assert resp.status_code == 401

def test_gateway_integration_with_backend(client):
    resp = client.post('/api/data', json={'key': 'value'})
    assert resp.status_code == 201

def test_gateway_error_handling(client):
    resp = client.get('/api/nonexistent')
    assert resp.status_code == 404

def test_gateway_performance(client):
    import time
    start_time = time.time()
    client.get('/api/test')
    duration = time.time() - start_time
    assert duration < 1
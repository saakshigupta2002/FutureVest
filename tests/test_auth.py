import pytest
import uuid
from backend.app import create_app
from backend.models import db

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
    with app.app_context():
        db.create_all()
    with app.test_client() as client:
        yield client

@pytest.mark.skip(reason="JWT functionality removed")
def test_register_success(client):
    unique_username = f"user_{uuid.uuid4()}"
    payload = {
        "username": unique_username,
        "email": f"{unique_username}@example.com",
        "password": "testpass"
    }
    resp = client.post('/api/auth/register', json=payload)
    assert resp.status_code == 201
    data = resp.get_json()
    assert 'message' in data

@pytest.mark.skip(reason="JWT functionality removed")
def test_register_duplicate_user(client):
    unique_username = f"user_{uuid.uuid4()}"
    payload = {
        "username": unique_username,
        "email": f"{unique_username}@example.com",
        "password": "testpass"
    }
    resp1 = client.post('/api/auth/register', json=payload)
    assert resp1.status_code == 201
    resp2 = client.post('/api/auth/register', json=payload)
    assert resp2.status_code == 400
    data = resp2.get_json()
    assert 'error' in data

@pytest.mark.skip(reason="Credentials replaced by AWS")
def test_login_invalid_credentials(client):
    payload = {"username": "nonexistent", "password": "wrongpass"}
    resp = client.post('/api/auth/login', json=payload)
    assert resp.status_code == 401
    data = resp.get_json()
    assert 'error' in data

@pytest.mark.skip(reason="JWT functionality removed")
def test_get_me_success(client):
    unique_username = f"user_{uuid.uuid4()}"
    payload = {
        "username": unique_username,
        "email": f"{unique_username}@example.com",
        "password": "testpass"
    }
    client.post('/api/auth/register', json=payload)
    login_payload = {"username": unique_username, "password": "testpass"}
    resp = client.post('/api/auth/login', json=login_payload)
    token = resp.get_json()['token']
    resp = client.get('/api/auth/me', headers={"Authorization": f"Bearer {token}"})
    assert resp.status_code == 200
    data = resp.get_json()
    assert data['username'] == unique_username
    assert data['email'] == f"{unique_username}@example.com"
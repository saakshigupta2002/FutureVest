import pytest
from unittest.mock import patch, MagicMock
from flask import Flask
from backend.app import create_app
import uuid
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
    app.config['TESTING'] = True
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

# 1. Functionality: Test registration endpoint returns success for valid input
@pytest.mark.skip(reason="JWT functionality removed")
def test_register_success(client):
    import uuid
    unique_username = f"testuser_{uuid.uuid4()}"
    payload = {'username': unique_username, 'email': f'{unique_username}@example.com', 'password': 'testpass'}
    resp = client.post('/api/auth/register', json=payload)
    assert resp.status_code == 200 or resp.status_code == 201
    data = resp.get_json()
    assert 'message' in data

# 2. Reliability: Test registration endpoint handles duplicate user gracefully
@pytest.mark.skip(reason="JWT functionality removed")
def test_register_duplicate_user(client):
    unique_username = f"testuser_{uuid.uuid4()}"
    unique_email = f"{unique_username}@example.com"
    payload = {'username': unique_username, 'email': unique_email, 'password': 'testpass'}
    # First registration should succeed
    resp1 = client.post('/api/auth/register', json=payload)
    assert resp1.status_code in [200, 201]
    # Second registration should fail with 400 or 409
    resp2 = client.post('/api/auth/register', json=payload)
    assert resp2.status_code in [400, 409]
    data = resp2.get_json()
    assert 'error' in data

# 3. Functionality: Test login endpoint returns token for valid credentials
@pytest.mark.skip(reason="JWT functionality removed")
def test_login_success(client):
    # Register the user first
    client.post('/api/auth/register', json={
        'username': 'testuser',
        'email': 'testuser@example.com',
        'password': 'testpass'
    })
    # Now login
    payload = {'username': 'testuser', 'password': 'testpass'}
    resp = client.post('/api/auth/login', json=payload)
    print(resp.status_code, resp.get_json())  # Debug print
    assert resp.status_code == 200
    data = resp.get_json()
    assert 'token' in data

# 4. Reliability: Test login endpoint handles invalid credentials
@pytest.mark.skip(reason="Credentials replaced by AWS")
@patch('backend.services.auth.routes.auth.login')
def test_login_invalid_credentials(mock_authenticate_user, client):
    mock_authenticate_user.side_effect = Exception("Invalid credentials")
    payload = {'username': 'testuser', 'password': 'wrongpass'}
    resp = client.post('/api/auth/login', json=payload)
    assert resp.status_code == 401 or resp.status_code == 400 or resp.status_code == 500
    data = resp.get_json()
    assert 'error' in data
import pytest
from unittest.mock import patch, MagicMock
from flask import Flask
from backend.app import create_app
import uuid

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
        from backend.models import db
        db.create_all()
    with app.test_client() as client:
        yield client

# 1. Functionality: Test registration endpoint returns success for valid input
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
    assert resp.status_code == 200
    data = resp.get_json()
    assert 'token' in data
    assert data['username'] == 'testuser'

# 2. Reliability: Test registration endpoint handles duplicate user gracefully
@pytest.mark.skip(reason="JWT functionality removed")
def test_register_duplicate_user(client):
    payload = {'username': 'testuser', 'email': 'testuser@example.com', 'password': 'testpass'}
    # First registration should succeed
    resp1 = client.post('/api/auth/register', json=payload)
    assert resp1.status_code in [200, 201]
    # Second registration should fail with 400
    resp2 = client.post('/api/auth/register', json=payload)
    assert resp2.status_code in [400, 409]
    data = resp2.get_json()
    assert 'error' in data

# 3. Reliability: Test login endpoint handles invalid credentials
@pytest.mark.skip(reason="Credentials replaced by AWS")
def test_login_invalid_credentials(client):
    # Register the user first
    client.post('/api/auth/register', json={
        'username': 'testuser',
        'email': 'testuser@example.com',
        'password': 'testpass'
    })
    # Now try wrong password
    payload = {'username': 'testuser', 'password': 'wrongpass'}
    resp = client.post('/api/auth/login', json=payload)
    assert resp.status_code in [400, 401, 500]
    data = resp.get_json()
    assert data is not None
    assert 'error' in data
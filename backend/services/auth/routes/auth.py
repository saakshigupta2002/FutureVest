from flask import Blueprint, request, jsonify, current_app, make_response
try:
    # For Docker environment 
    from models import User
    from extensions import db
except ImportError:
    # For test/integration environment
    from backend.services.auth.models import User
    from backend.services.auth.extensions import db
from datetime import datetime, timedelta, timezone
from sqlalchemy import or_
import jwt

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')

    # Check for existing user by username or email
    if User.query.filter((User.username == username) | (User.email == email)).first():
        return jsonify({'error': 'User already exists'}), 400

    user = User(username=username, email=email)
    user.set_password(password)
    db.session.add(user)
    db.session.commit()
    return jsonify({'message': 'User registered successfully'}), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.json
    user = User.query.filter(
        or_(User.username == data['username'], User.email == data['username'])
    ).first()

    if user and user.check_password(data['password']):
        token = jwt.encode({
            'user_id': user.id,
            'exp': datetime.now(timezone.utc) + timedelta(hours=24)
        }, current_app.config['SECRET_KEY'], algorithm='HS256')
        
        response = make_response(jsonify({'username': user.username, 'token': token}))
        response.set_cookie(
            'token',
            token,
            httponly=True,
            secure=False,
            samesite='None',
            max_age=86400
        )
        return response
    return jsonify({'error': 'Invalid credentials'}), 401

@auth_bp.route('/logout', methods=['POST'])
def logout():
    response = make_response(jsonify({'message': 'Logged out successfully'}))
    response.delete_cookie('token')
    return response

@auth_bp.route('/me', methods=['GET'])
def get_me():
    username = request.args.get('username')
    if username:
        user = User.query.filter_by(username=username).first()
        if not user:
            return jsonify({'error': 'User not found'}), 404
        return jsonify({'username': user.username, 'email': user.email})

    token = request.cookies.get('token')
    if not token:
        return jsonify({'error': 'Missing token'}), 401
    try:
        payload = jwt.decode(token, current_app.config['SECRET_KEY'], algorithms=['HS256'])
        user = db.session.get(User, payload['user_id'])  # <-- updated line
        if not user:
            return jsonify({'error': 'User not found'}), 404
        return jsonify({'username': user.username, 'email': user.email})
    except Exception:
        return jsonify({'error': 'Invalid token'}), 401

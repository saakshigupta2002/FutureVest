from flask import Blueprint, request, jsonify
from models import User, db, fake_db

auth_bp = Blueprint('auth', __name__)

# Global variable to store current logged-in user
current_user = {'user': None}

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    print(f"[REGISTER] Received: {data}")
    username = data.get('username')
    password = data.get('password')
    email = data.get('email')
    if not username or not password or not email:
        return jsonify({'success': False, 'message': 'Missing fields'}), 400
    if username in fake_db:
        return jsonify({'success': False, 'message': 'User already exists'}), 409
    user = User(username=username, password=password, email=email)
    fake_db[username] = user
    print(f"[REGISTER] User created: {username}")
    return jsonify({'success': True, 'message': 'User registered', 'data': user.to_dict()}), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    print(f"[LOGIN] Received: {data}")
    username = data.get('username')
    password = data.get('password')
    user = fake_db.get(username)
    if not user or user.password != password:
        return jsonify({'success': False, 'message': 'Invalid credentials'}), 401
    current_user['user'] = user
    print(f"[LOGIN] User logged in: {username}")
    return jsonify({'success': True, 'message': 'Login successful', 'data': user.to_dict()}), 200

@auth_bp.route('/me', methods=['GET'])
def me():
    print(f"[ME] Current user: {current_user['user']}")
    if not current_user['user']:
        return jsonify({'success': False, 'message': 'Not logged in'}), 401
    return jsonify({'success': True, 'data': current_user['user'].to_dict()}), 200

@auth_bp.route('/logout', methods=['POST'])
def logout():
    print(f"[LOGOUT] Logging out user: {current_user['user']}")
    current_user['user'] = None
    return jsonify({'success': True, 'message': 'Logged out'}), 200 
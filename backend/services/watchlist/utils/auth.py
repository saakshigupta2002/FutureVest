from flask import request
import jwt
from backend.config import Config

def get_user_id_from_token(request):
    """
    Get and validate JWT token from cookie, return user ID
    Returns None if token is invalid or doesn't exist
    """
    token = request.cookies.get('token')
    if not token:
        return None
        
    try:
        payload = jwt.decode(token, Config.SECRET_KEY, algorithms=['HS256'])
        return payload.get('user_id')
    except (jwt.InvalidTokenError, IndexError):
        return None 
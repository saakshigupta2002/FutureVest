from functools import wraps
from flask import jsonify
import logging

logger = logging.getLogger(__name__)

def handle_api_error(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        try:
            return f(*args, **kwargs)
        except Exception as e:
            logger.error(f"API Error: {str(e)}", exc_info=True)
            return jsonify({
                'error': 'Internal server error',
                'message': str(e)
            }), 500
    return decorated_function

def handle_validation_error(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        try:
            return f(*args, **kwargs)
        except ValueError as e:
            logger.warning(f"Validation Error: {str(e)}")
            return jsonify({
                'error': 'Validation error',
                'message': str(e)
            }), 400
    return decorated_function 
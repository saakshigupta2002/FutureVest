from flask import Blueprint, jsonify
from models import fake_tooltips

tooltips_bp = Blueprint('tooltips', __name__)

@tooltips_bp.route('/', methods=['GET'])
def get_tooltips():
    print("[TOOLTIPS] Query all")
    return jsonify({'success': True, 'data': fake_tooltips}) 
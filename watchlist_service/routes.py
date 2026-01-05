from flask import Blueprint, request, jsonify
from models import fake_groups

watchlist_bp = Blueprint('watchlist', __name__)

@watchlist_bp.route('/groups', methods=['GET'])
def get_groups():
    print("[GROUPS] Query all")
    return jsonify({'success': True, 'data': list(fake_groups.values())})

@watchlist_bp.route('/groups', methods=['POST'])
def create_group():
    data = request.get_json()
    print(f"[GROUPS] Create: {data}")
    name = data.get('name')
    if not name:
        return jsonify({'success': False, 'message': 'Missing name'}), 400
    group_id = str(len(fake_groups) + 1)
    fake_groups[group_id] = {'id': group_id, 'name': name, 'items': []}
    return jsonify({'success': True, 'data': fake_groups[group_id]})

@watchlist_bp.route('/groups/<group_id>/items', methods=['POST'])
def add_item(group_id):
    data = request.get_json()
    print(f"[ITEMS] Add: {data} to group {group_id}")
    symbol = data.get('symbol')
    if not symbol or group_id not in fake_groups:
        return jsonify({'success': False, 'message': 'Invalid group or symbol'}), 400
    fake_groups[group_id]['items'].append(symbol)
    return jsonify({'success': True, 'data': fake_groups[group_id]}) 
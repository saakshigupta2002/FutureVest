from flask import Blueprint, request, jsonify
try:
    # For Docker environment 
    from models import WatchlistGroup, WatchlistItem
    from extensions import db
except ImportError:
    # For test/integration environment
    from backend.services.watchlist.models import WatchlistGroup, WatchlistItem
    from backend.services.watchlist.extensions import db

watchlist_bp = Blueprint('watchlist', __name__)

# Get all groups and their items for current user
@watchlist_bp.route('/groups', methods=['GET'])
def get_groups():
    username = request.args.get('username')
    if not username:
        return jsonify({'error': 'Missing username'}), 400
    groups = WatchlistGroup.query.filter_by(username=username).all()
    result = []
    for group in groups:
        items = [{'id': item.id, 'symbol': item.symbol} for item in group.items]
        result.append({'id': group.id, 'name': group.name, 'items': items})
    return jsonify(result)

@watchlist_bp.route('/groups', methods=['POST'])
def create_group():
    data = request.json
    username = data.get('username')
    name = data.get('name', '').strip()
    if not username or not name:
        return jsonify({'error': 'Missing username or name'}), 400
    group = WatchlistGroup(username=username, name=name)
    db.session.add(group)
    db.session.commit()
    return jsonify({'id': group.id, 'name': group.name, 'items': []})

@watchlist_bp.route('/groups/<int:group_id>', methods=['PUT'])
def update_group(group_id):
    data = request.json
    username = data.get('username')
    name = data.get('name', '').strip()
    if not username or not name:
        return jsonify({'error': 'Missing username or name'}), 400
    group = WatchlistGroup.query.filter_by(id=group_id, username=username).first()
    if not group:
        return jsonify({'error': 'Group not found'}), 404
    group.name = name
    db.session.commit()
    return jsonify({'id': group.id, 'name': group.name})

@watchlist_bp.route('/groups/<int:group_id>', methods=['DELETE'])
def delete_group(group_id):
    data = request.json
    username = data.get('username')
    if not username:
        return jsonify({'error': 'Missing username'}), 400
    group = WatchlistGroup.query.filter_by(id=group_id, username=username).first()
    if not group:
        return jsonify({'error': 'Group not found'}), 404
    db.session.delete(group)
    db.session.commit()
    return jsonify({'result': 'ok'})

@watchlist_bp.route('/groups/<int:group_id>/items', methods=['POST'])
def add_stock(group_id):
    data = request.json
    username = data.get('username')
    symbol = data.get('symbol', '').strip().upper()
    if not username or not symbol:
        return jsonify({'error': 'Missing username or symbol'}), 400
    group = WatchlistGroup.query.filter_by(id=group_id, username=username).first()
    if not group:
        return jsonify({'error': 'Group not found'}), 404
    existing_item = WatchlistItem.query.filter_by(group_id=group_id, symbol=symbol).first()
    if existing_item:
        return jsonify({'error': 'Stock already in watchlist'}), 400
    item = WatchlistItem(group_id=group_id, symbol=symbol)
    db.session.add(item)
    db.session.commit()
    return jsonify({'id': item.id, 'symbol': item.symbol})

@watchlist_bp.route('/groups/<int:group_id>/items/<symbol>', methods=['DELETE'])
def remove_stock(group_id, symbol):
    data = request.json
    username = data.get('username')
    if not username:
        return jsonify({'error': 'Missing username'}), 400
    group = WatchlistGroup.query.filter_by(id=group_id, username=username).first()
    if not group:
        return jsonify({'error': 'Group not found'}), 404
    item = WatchlistItem.query.filter_by(group_id=group_id, symbol=symbol).first()
    if not item:
        return jsonify({'error': 'Item not found'}), 404
    db.session.delete(item)
    db.session.commit()
    return jsonify({'result': 'ok'})

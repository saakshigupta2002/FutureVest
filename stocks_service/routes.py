from flask import Blueprint, request, jsonify
from models import db, Stock

stocks_bp = Blueprint('stocks', __name__)

@stocks_bp.route('/scan', methods=['POST'])
def scan_stocks():
    data = request.get_json()
    print(f"[SCAN] Received: {data}")
    stocks = Stock.query.all()
    return jsonify({'success': True, 'data': [s.to_dict() for s in stocks]})

@stocks_bp.route('/stock/<ticker>', methods=['GET'])
def get_stock(ticker):
    print(f"[DETAIL] Query: {ticker}")
    stock = Stock.query.filter_by(symbol=ticker.upper()).first()
    if not stock:
        return jsonify({'success': False, 'message': 'Stock not found'}), 404
    return jsonify({'success': True, 'data': stock.to_dict()})

@stocks_bp.route('/stock/<ticker>/chart', methods=['GET'])
def get_chart(ticker):
    print(f"[CHART] Query: {ticker}")

    return jsonify({'success': True, 'data': []}) 
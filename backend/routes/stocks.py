from flask import Blueprint, request, jsonify
from backend.services.stocks.utils.finnhub_yfinance import get_quote, get_overview, get_time_series
import requests

stocks_bp = Blueprint('stocks', __name__)

@stocks_bp.route('/search', methods=['GET'])
def search_stocks():
    query = request.args.get('query', '')
    url = f"https://query2.finance.yahoo.com/v1/finance/search?q={query}"
    
    headers = {
        'User-Agent': 'Mozilla/5.0'
    }

    r = requests.get(url, headers=headers)

    # Print the status code and response text
    print("Status code:", r.status_code)
    print("Response text:", r.text[:500])  # show first 500 chars

    try:
        results = r.json().get('quotes', [])
    except Exception as e:
        print("Failed to decode JSON:", e)
        return jsonify({'error': 'Failed to fetch or decode response from Yahoo Finance'}), 500

    return jsonify([
        {
            'symbol': item.get('symbol'),
            'name': item.get('shortname') or item.get('longname'),
            'region': item.get('exchangeDisplay') or item.get('exchange') or item.get('region') or 'Unknown'
        }
        for item in results if item.get('symbol') and item.get('quoteType') == 'EQUITY'
    ])

@stocks_bp.route('/stock/<symbol>', methods=['GET'])
def get_stock(symbol):
    try:
        price = get_quote(symbol)
        overview = get_overview(symbol)

        if not price or not overview:
            raise ValueError("Invalid symbol or data missing")

        pe = float(overview['PE']) if overview['PE'] else 0
        growth = float(overview['growth']) if overview['growth'] else 0
        peg = pe / growth if growth else None
        fv_score = round(100 / peg, 1) if peg else None

        return jsonify({
            'symbol': symbol,
            'price': {
                'price': price['price'],
                'open': price['open'],
                'high': price['high'],
                'low': price['low'],
                'prev_close': price['prev_close'],
                'source': price['source']
            },
            'pe_ratio': overview['PE'],
            'dividend_yield': overview['dividendYield'],
            'market_cap': overview['marketCap'],
            'earnings_growth': overview['growth'],
            'fv_score': fv_score,
            'sector': overview['sector'],
            'sentiment': None,
            'source': overview.get('source', 'unknown')
        })

    except Exception as e:
        print(f"[ERROR] get_stock({symbol}):", e)
        return jsonify({'error': 'Unable to retrieve stock data'}), 400

@stocks_bp.route('/stock/<symbol>/chart', methods=['GET'])
def get_stock_chart(symbol):
    interval = request.args.get('interval', '1d')
    period = '5d' if interval == '1d' else '1mo'
    data = get_time_series(symbol, interval=interval, period=period)
    return jsonify(data)

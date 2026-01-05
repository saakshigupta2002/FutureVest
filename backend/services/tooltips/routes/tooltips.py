from flask import Blueprint, jsonify

tooltips_bp = Blueprint('tooltips', __name__)

TOOLTIPS = {
    'pe_ratio': 'Price/Earnings ratio: A measure of valuation based on current share price relative to per-share earnings.',
    'dividend_yield': 'Dividend Yield: The ratio of a company\'s annual dividend compared to its share price.',
    'market_cap': 'Market Capitalization: The total value of a company\'s outstanding shares.',
    'earnings_growth': 'Earnings Growth: The annual rate of growth of earnings from investments.',
    'fv_score': 'FutureVest Valuation Score: A custom score based on PEG ratio to assess growth at a reasonable price.'
}

@tooltips_bp.route('/tooltips', methods=['GET'])
def get_tooltips():
    return jsonify(TOOLTIPS)

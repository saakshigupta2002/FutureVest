from flask import Flask, jsonify
from config import Config
from routes import stocks_bp, scan_bp
from flask_cors import CORS
import threading
import logging
import os

app = Flask(__name__)
CORS(app, supports_credentials=True, origins="*") # Allow all cross-origin requests
app.config.from_object(Config)

app.register_blueprint(stocks_bp, url_prefix='/api/stocks')
app.register_blueprint(scan_bp, url_prefix='/api/stocks')

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger('StocksApp')

def start_sp500_updater():
    try:
        import sys
        import os
        current_dir = os.path.dirname(os.path.abspath(__file__))
        routes_dir = os.path.join(current_dir, 'routes')
        if routes_dir not in sys.path:
            sys.path.insert(0, routes_dir)
        
        from routes.sp500_updater import SP500Updater
        
        logger.info("Starting SP500 background updater thread...")
        updater = SP500Updater(enable_signals=False)
        updater.run()
    except Exception as e:
        logger.error(f"SP500 updater thread failed to start: {e}")
        import traceback
        logger.error(f"Error details: {traceback.format_exc()}")

@app.route('/health')
def health_check():
    return jsonify({
        'status': 'healthy',
        'service': 'stocks'
    })

@app.route('/api/stocks/updater/status')
def updater_status():
    try:
        from routes.sp500_db import check_db_exists_and_populated, get_all_stocks
        
        has_data = check_db_exists_and_populated()
        stock_count = len(get_all_stocks()) if has_data else 0
        
        return jsonify({
            'status': 'running',
            'has_data': has_data,
            'stock_count': stock_count,
            'message': f'SP500 database contains {stock_count} stocks'
        })
    except Exception as e:
        return jsonify({
            'status': 'error',
            'error': str(e)
        }), 500

if __name__ == '__main__':
    sp500_thread = threading.Thread(target=start_sp500_updater, daemon=True)
    sp500_thread.start()
    logger.info("SP500 updater thread started")
    
    logger.info("Starting Stocks API service...")
    app.run(host='0.0.0.0', port=5002)

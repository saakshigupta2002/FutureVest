import os, sys
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from flask import Flask, jsonify
from flask_cors import CORS

try:
    # For Docker environment 
    from config import Config
    from extensions import db
    from routes.watchlist import watchlist_bp
except ImportError:
    # For test/integration environment
    from backend.services.watchlist.config import Config
    from backend.services.watchlist.extensions import db
    from backend.services.watchlist.routes.watchlist import watchlist_bp

app = Flask(__name__)
app.config.from_object(Config)
CORS(app, origins="*")
db.init_app(app)

with app.app_context():
    try:
        from models import WatchlistGroup, WatchlistItem
    except ImportError:
        from backend.services.watchlist.models import WatchlistGroup, WatchlistItem
    db.create_all()

app.register_blueprint(watchlist_bp, url_prefix='/api/watchlist')

@app.route('/health')
def health_check():
    return jsonify({
        'status': 'healthy',
        'service': 'watchlist',
        'database': 'connected' if db.engine.pool.checkedout() == 0 else 'busy'
    })

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5004)

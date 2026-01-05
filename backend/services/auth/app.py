from flask import Flask, jsonify
from flask_cors import CORS

try:
    # For Docker environment 
    from config import Config
    from extensions import db
    from routes.auth import auth_bp
    from models import User
except ImportError:
    # For test/integration environment
    from backend.services.auth.config import Config
    from backend.services.auth.extensions import db
    from backend.services.auth.routes.auth import auth_bp
    from backend.services.auth.models import User
app = Flask(__name__)
app.config.from_object(Config)



CORS(app, supports_credentials=True, origins="*")
 
db.init_app(app)

with app.app_context():
    db.create_all()

app.register_blueprint(auth_bp, url_prefix='/api/auth')

@app.route('/health')
def health_check():
    return jsonify({
        'status': 'healthy',
        'service': 'auth',
        'database': 'connected' if db.engine.pool.checkedout() == 0 else 'busy'
    })

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001)

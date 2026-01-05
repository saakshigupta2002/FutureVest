from flask import Flask
from flask_cors import CORS
from routes import watchlist_bp

app = Flask(__name__)
CORS(app, supports_credentials=True)

app.register_blueprint(watchlist_bp)

if __name__ == '__main__':
    print('Starting Flask Watchlist Service...')
    app.run(host='0.0.0.0', port=5004, debug=True) 
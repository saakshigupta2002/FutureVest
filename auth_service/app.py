from flask import Flask
from flask_cors import CORS
from routes import auth_bp

app = Flask(__name__)
CORS(app, supports_credentials=True)  # 允许所有跨域，支持带cookie

app.register_blueprint(auth_bp)

if __name__ == '__main__':
    print('Starting Flask Auth Service...')
    app.run(host='0.0.0.0', port=5001, debug=True) 
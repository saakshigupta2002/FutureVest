from flask import Flask
from flask_cors import CORS
from routes import tooltips_bp

app = Flask(__name__)
CORS(app, supports_credentials=True)

app.register_blueprint(tooltips_bp)

if __name__ == '__main__':
    print('Starting Flask Tooltips Service...')
    app.run(host='0.0.0.0', port=5003, debug=True) 
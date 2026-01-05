from flask import Flask
from flask_cors import CORS
from models import db
from routes import stocks_bp

app = Flask(__name__)
app.config.from_pyfile('config.py')
db.init_app(app)
CORS(app, supports_credentials=True)

app.register_blueprint(stocks_bp)

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    print('Starting Flask Stocks Service...')
    app.run(host='0.0.0.0', port=5002, debug=True) 
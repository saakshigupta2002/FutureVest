from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

class Stock(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    symbol = db.Column(db.String(16), unique=True, nullable=False)
    name = db.Column(db.String(128), nullable=False)
    current_price = db.Column(db.Float, nullable=False)
    pe_ratio = db.Column(db.Float, nullable=True)

    def to_dict(self):
        return {
            'id': self.id,
            'symbol': self.symbol,
            'name': self.name,
            'currentPrice': self.current_price,
            'peRatio': self.pe_ratio
        }

# Fake stock data
fake_stocks = {
    'AAPL': {'symbol': 'AAPL', 'name': 'Apple Inc.', 'currentPrice': 180, 'peRatio': 28.5},
    'MSFT': {'symbol': 'MSFT', 'name': 'Microsoft Corp.', 'currentPrice': 320, 'peRatio': 35.2},
    'GOOGL': {'symbol': 'GOOGL', 'name': 'Alphabet Inc.', 'currentPrice': 2700, 'peRatio': 25.4}
} 
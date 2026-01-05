try:
    # For Docker environment 
    from extensions import db
except ImportError:
    # For test/integration environment
    from backend.services.watchlist.extensions import db

class WatchlistGroup(db.Model):
    __tablename__ = 'watchlist_group'
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), nullable=False, index=True)
    name = db.Column(db.String(64), nullable=False)
    items = db.relationship('WatchlistItem', backref='group', cascade='all, delete-orphan', lazy=True)

class WatchlistItem(db.Model):
    __tablename__ = 'watchlist_item'
    id = db.Column(db.Integer, primary_key=True)
    group_id = db.Column(db.Integer, db.ForeignKey('watchlist_group.id'), nullable=False, index=True)
    symbol = db.Column(db.String(10), nullable=False)

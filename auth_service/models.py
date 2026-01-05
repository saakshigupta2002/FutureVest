# You can switch to SQLAlchemy if needed, here is a simple fake DB for demo

class User:
    def __init__(self, username, password, email):
        self.username = username
        self.password = password
        self.email = email
    def to_dict(self):
        return {
            'username': self.username,
            'email': self.email
        }

# Fake in-memory DB
fake_db = {}

db = None  # Placeholder for SQLAlchemy if you want to use it 
from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash
import os

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = 'postgresql://fvuser:fvpassword@futurevest-db.cluster-cn4qiou48i3r.us-east-1.rds.amazonaws.com:5432/futurevest'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)

def test_database():
    try:
        # Create tables
        with app.app_context():
            db.create_all()
            print("✅ Database tables created successfully")

            # Test inserting a user
            test_user = User(
                username='testuser',
                email='test@example.com',
                password_hash=generate_password_hash('testpassword')
            )
            db.session.add(test_user)
            db.session.commit()
            print("✅ Successfully inserted test user")

            # Test querying the user
            user = User.query.filter_by(username='testuser').first()
            if user:
                print(f"✅ Successfully retrieved user: {user.username}")
            else:
                print("❌ Failed to retrieve user")

            # Clean up
            db.session.delete(user)
            db.session.commit()
            print("✅ Successfully cleaned up test data")

    except Exception as e:
        print(f"❌ Database test failed: {str(e)}")

if __name__ == '__main__':
    test_database() 
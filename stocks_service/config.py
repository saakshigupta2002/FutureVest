import os
SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL', 'sqlite:///stocks.db')
SQLALCHEMY_TRACK_MODIFICATIONS = False 
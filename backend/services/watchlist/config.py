import os

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY')
    SQLALCHEMY_DATABASE_URI = 'postgresql://fvuser:fvpassword@futurevest-db.cluster-cn4qiou48i3r.us-east-1.rds.amazonaws.com:5432/futurevest'
    SQLALCHEMY_TRACK_MODIFICATIONS = False

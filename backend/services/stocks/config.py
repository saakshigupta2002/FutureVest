import os

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY')
    FINNHUB_API_KEY = os.environ.get('FINNHUB_API_KEY')

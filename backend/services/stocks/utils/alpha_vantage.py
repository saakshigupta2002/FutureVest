import requests
from flask import current_app

BASE_URL = 'https://www.alphavantage.co/query'

def get_quote(symbol):
    params = {
        'function': 'GLOBAL_QUOTE',
        'symbol': symbol,
        'apikey': current_app.config['ALPHA_VANTAGE_API_KEY']
    }
    r = requests.get(BASE_URL, params=params)
    return r.json().get('Global Quote', {})

def get_overview(symbol):
    params = {
        'function': 'OVERVIEW',
        'symbol': symbol,
        'apikey': current_app.config['ALPHA_VANTAGE_API_KEY']
    }
    r = requests.get(BASE_URL, params=params)
    return r.json()

def get_time_series(symbol, interval='DAILY'):
    function = {
        '1d': 'TIME_SERIES_INTRADAY',
        '5min': 'TIME_SERIES_INTRADAY',
        '1w': 'TIME_SERIES_DAILY',
        '1m': 'TIME_SERIES_DAILY',
        '1y': 'TIME_SERIES_WEEKLY'
    }[interval]
    params = {
        'function': function,
        'symbol': symbol,
        'apikey': current_app.config['ALPHA_VANTAGE_API_KEY']
    }
    if function == 'TIME_SERIES_INTRADAY':
        params['interval'] = '5min'
    r = requests.get(BASE_URL, params=params)
    return r.json()

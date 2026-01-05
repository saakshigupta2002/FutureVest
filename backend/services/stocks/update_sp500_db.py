import time
from routes.sp500_db import upsert_stock, init_db
from utils.finnhub_yfinance import get_overview
import pandas as pd
import os

def get_sp500_symbols():
    csv_path = os.path.join(os.path.dirname(__file__), 'constituents.csv')
    df = pd.read_csv(csv_path)
    return df['Symbol'].tolist()

def update_half_stocks():
    symbols = get_sp500_symbols()
    half = len(symbols) // 2
    now = int(time.time() / 300)
    if now % 2 == 0:
        update_list = symbols[:half]
    else:
        update_list = symbols[half:]
    for symbol in update_list:
        try:
            overview = get_overview(symbol)
            if overview:
                upsert_stock({
                    'symbol': symbol,
                    'name': overview.get('shortName') or symbol,
                    'market_cap': overview.get('marketCap'),
                    'pe_ratio': overview.get('PE'),
                    'dividend_yield': overview.get('dividendYield'),
                    'earnings_growth': overview.get('growth'),
                    'sector': overview.get('sector'),
                    'current_price': overview.get('currentPrice')
                })
                print(f"Updated {symbol}")
        except Exception as e:
            print(f"Error updating {symbol}: {e}")

if __name__ == '__main__':
    init_db()
    while True:
        update_half_stocks()
        time.sleep(300) 
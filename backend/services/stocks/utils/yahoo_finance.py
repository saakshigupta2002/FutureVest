import yfinance as yf

def get_quote(symbol):
    stock = yf.Ticker(symbol)
    return stock.info.get('currentPrice')

def get_overview(symbol):
    stock = yf.Ticker(symbol)
    return {
        'PE': stock.info.get('trailingPE'),
        'growth': stock.info.get('earningsQuarterlyGrowth'),
        'dividendYield': stock.info.get('dividendYield'),
        'marketCap': stock.info.get('marketCap'),
        'sector': stock.info.get('sector')
    }

def get_time_series(symbol, interval='1d', period='5d'):
    stock = yf.Ticker(symbol)
    df = stock.history(period=period, interval=interval)
    return df.reset_index().to_dict(orient='records')

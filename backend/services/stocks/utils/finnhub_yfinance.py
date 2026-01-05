import requests
import yfinance as yf
import os

def get_quote(symbol):
    # Primary: yfinance
    try:
        print(f"[INFO] Attempting to use yfinance for quote: {symbol}")
        ticker = yf.Ticker(symbol)
        hist = ticker.history(period="2d")
        if not hist.empty and len(hist) >= 2:
            prev = hist.iloc[-2]
            last = hist.iloc[-1]
            current_price = float(last["Close"])
            prev_close = float(prev["Close"])
            change = current_price - prev_close
            change_percent = (change / prev_close) * 100 if prev_close != 0 else 0
            print(f"[INFO] yfinance quote successful for {symbol}")
            return {
                "price": current_price,
                "open": float(last["Open"]),
                "high": float(last["High"]),
                "low": float(last["Low"]),
                "prev_close": prev_close,
                "change": change,
                "change_percent": change_percent,
                "source": "yFinance"
            }
        elif not hist.empty:
            last = hist.iloc[-1]
            current_price = float(last["Close"])
            prev_close = float(last["Close"])
            change = 0
            change_percent = 0
            print(f"[INFO] yfinance quote (single day) for {symbol}")
            return {
                "price": current_price,
                "open": float(last["Open"]),
                "high": float(last["High"]),
                "low": float(last["Low"]),
                "prev_close": prev_close,
                "change": change,
                "change_percent": change_percent,
                "source": "yFinance"
            }
        else:
            print(f"[WARN] yfinance returned empty history for {symbol}")
    except Exception as e:
        print(f"[WARN] yfinance quote failed for {symbol}: {e}")

    # Fallback: Finnhub
    try:
        print(f"[INFO] Falling back to Finnhub for quote: {symbol}")
        finnhub_key = os.environ.get("FINNHUB_API_KEY")
        if not finnhub_key:
            print("[ERROR] FINNHUB_API_KEY not found in environment variables")
            return None
        res = requests.get(
            f"https://finnhub.io/api/v1/quote",
            params={"symbol": symbol, "token": finnhub_key},
            timeout=5
        )
        if res.status_code == 200:
            data = res.json()
            if data.get("c"):
                current_price = float(data.get("c", 0))
                prev_close = float(data.get("pc", 0))
                change = current_price - prev_close
                change_percent = (change / prev_close) * 100 if prev_close != 0 else 0
                print(f"[INFO] Finnhub quote successful for {symbol}")
                return {
                    "price": current_price,
                    "open": float(data.get("o", 0)),
                    "high": float(data.get("h", 0)),
                    "low": float(data.get("l", 0)),
                    "prev_close": prev_close,
                    "change": change,
                    "change_percent": change_percent,
                    "source": "finnhub"
                }
            else:
                print(f"[WARN] Finnhub returned no price data for {symbol}")
        elif res.status_code == 429:
            print("[ERROR] Finnhub rate limit exceeded")
            raise Exception("Finnhub rate limit exceeded")
        else:
            print(f"[ERROR] Finnhub API returned status code {res.status_code}")
    except Exception as e:
        print(f"[ERROR] Finnhub quote failed for {symbol}: {e}")

    # Fallback: use latest two days' closing prices from get_time_series
    try:
        print(f"[INFO] Fallback to get_time_series for {symbol}")
        from .finnhub_yfinance import get_time_series
        data = get_time_series(symbol, interval='1d', period='5d')
        if data and len(data) >= 2:
            prev = data[-2]
            last = data[-1]
            current_price = float(last["Close"])
            prev_close = float(prev["Close"])
            change = current_price - prev_close
            change_percent = (change / prev_close) * 100 if prev_close != 0 else 0
            return {
                "price": current_price,
                "open": float(last["Open"]),
                "high": float(last["High"]),
                "low": float(last["Low"]),
                "prev_close": prev_close,
                "change": change,
                "change_percent": change_percent,
                "source": "chart_fallback"
            }
        elif data and len(data) > 0:
            last = data[-1]
            current_price = float(last["Close"])
            prev_close = float(last["Close"])
            change = 0
            change_percent = 0
            return {
                "price": current_price,
                "open": float(last["Open"]),
                "high": float(last["High"]),
                "low": float(last["Low"]),
                "prev_close": prev_close,
                "change": change,
                "change_percent": change_percent,
                "source": "chart_fallback"
            }
    except Exception as e:
        print(f"[ERROR] get_time_series fallback failed for {symbol}: {e}")

    return {
        "price": 0,
        "open": 0,
        "high": 0,
        "low": 0,
        "prev_close": 0,
        "change": 0,
        "change_percent": 0,
        "source": "none"
    }

def get_overview(symbol):
    # Primary: yfinance
    try:
        print(f"[INFO] Attempting to use yfinance for overview: {symbol}")
        ticker = yf.Ticker(symbol)
        info = ticker.info
        print(f"[INFO] yfinance overview successful for {symbol}")
        

        current_price = None
        price_fields = ['currentPrice', 'regularMarketPrice', 'previousClose', 'open']
        for field in price_fields:
            if info.get(field):
                current_price = float(info.get(field))
                break
        
        return {
            "marketCap": float(info.get("marketCap", 0)),
            "sector": info.get("sector", "Unknown"),
            "PE": float(info.get("trailingPE", 0)),
            "growth": float(info.get("earningsQuarterlyGrowth", 0)),
            "dividendYield": float(info.get("dividendYield", 0)),
            "ps_ratio": float(info.get("priceToSalesTrailing12Months", 0)),
            "currentPrice": current_price,
            "shortName": info.get("shortName") or info.get("longName"),
            "source": "yFinance"
        }
    except Exception as e:
        print(f"[WARN] yfinance overview failed for {symbol}: {e}")

    # Fallback: Finnhub
    try:
        print(f"[INFO] Falling back to Finnhub for overview: {symbol}")
        finnhub_key = os.environ.get("FINNHUB_API_KEY")
        if not finnhub_key:
            print("[ERROR] FINNHUB_API_KEY not found in environment variables")
            return None
            
        res = requests.get(
            f"https://finnhub.io/api/v1/stock/profile2",
            params={"symbol": symbol, "token": finnhub_key},
            timeout=5
        )
        if res.status_code == 200:
            data = res.json()
            print(f"[INFO] Finnhub overview successful for {symbol}")
            return {
                "marketCap": float(data.get("marketCapitalization", 0)),
                "sector": data.get("finnhubIndustry", "Unknown"),
                "PE": float(data.get("peBasicExclExtraTTM", 0)),
                "growth": None,
                "dividendYield": float(data.get("dividendYield", 0)) if data.get("dividendYield") else 0,
                "ps_ratio": float(data.get("priceToSalesTTM", 0)),
                "currentPrice": None,
                "shortName": data.get("name"),
                "source": "finnhub"
            }
        elif res.status_code == 429:
            print("[ERROR] Finnhub rate limit exceeded")
            raise Exception("Finnhub rate limit exceeded")
        else:
            print(f"[ERROR] Finnhub API returned status code {res.status_code}")
    except Exception as e:
        print(f"[ERROR] Finnhub overview failed for {symbol}: {e}")

    return None

def get_time_series(symbol, interval="1d", period="5d"):
    try:
        print(f"[INFO] Using yfinance for chart: {symbol}, interval: {interval}, period: {period}")
        ticker = yf.Ticker(symbol)
        hist = ticker.history(interval=interval, period=period)
        print(f"[DEBUG] yfinance history shape: {hist.shape}")
        chart_data = []
        for date, row in hist.iterrows():
            chart_data.append({
                "Date": date.strftime("%a, %d %b %Y %H:%M:%S GMT"),
                "Open": row["Open"],
                "High": row["High"],
                "Low": row["Low"],
                "Close": row["Close"],
                "Volume": row["Volume"],
                "Dividends": row.get("Dividends", 0.0),
                "Stock Splits": row.get("Stock Splits", 0.0)
            })
        print(f"[DEBUG] Returning chart data with {len(chart_data)} points")
        return chart_data
    except Exception as e:
        print(f"[ERROR] yfinance chart failed: {e}")
        return []

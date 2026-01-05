import os
import sys
sys.path.append(os.path.join(os.path.dirname(__file__), '..'))

from flask import Blueprint, request, jsonify
from utils.finnhub_yfinance import get_quote, get_overview, get_time_series
from utils.stock_scoring import (
    calculate_stock_score,
    DEFAULT_PE_THRESHOLDS,
    DEFAULT_PS_THRESHOLDS,
    DEFAULT_PEG_THRESHOLDS,
    DEFAULT_WEIGHTS
)
from utils.enhanced_scoring import enhanced_futurevest_score, simple_futurevest_score_safe

import requests

stocks_bp = Blueprint('stocks', __name__)

@stocks_bp.route('/search', methods=['GET'])
def search_stocks():
    # Get the search query from the request
    query = request.args.get('query', '')
    print(f"[INFO] Searching for stocks with query: {query}")
    
    url = f"https://query2.finance.yahoo.com/v1/finance/search?q={query}"
    headers = {'User-Agent': 'Mozilla/5.0'}
    r = requests.get(url, headers=headers)

    # Print status and part of the response for debugging
    print(f"[INFO] Yahoo Finance API status code: {r.status_code}")
    print(f"[INFO] Yahoo Finance API response: {r.text[:500]}")

    try:
        results = r.json().get('quotes', [])
        print(f"[INFO] Found {len(results)} results from Yahoo Finance")
    except Exception as e:
        print(f"[ERROR] Failed to decode JSON from Yahoo Finance: {e}")
        return jsonify({'error': 'Failed to fetch or decode response from Yahoo Finance'}), 500

    detailed_results = []
    for item in results:
        if not (item.get('symbol') and item.get('quoteType') == 'EQUITY'):
            continue
            
        symbol = item.get('symbol')
        name = item.get('shortname') or item.get('longname') or item.get('symbol') or 'Unknown Company'
        region = item.get('exchangeDisplay') or item.get('exchange') or item.get('region') or 'Unknown'
        
        print(f"[INFO] Processing stock: {symbol} ({name})")
        
        # Get detailed info for each symbol
        quote = get_quote(symbol)
        if not quote:
            print(f"[WARN] Failed to get quote for {symbol}")
            continue
            
        overview = get_overview(symbol)
        if not overview:
            print(f"[WARN] Failed to get overview for {symbol}")
            continue
            
        # Defensive: If API fails, fill with None or 0
        current_price = quote.get('price', 0)
        pe_ratio = overview.get('PE', 0)
        dividend_yield = overview.get('dividendYield', 0)
        market_cap = overview.get('marketCap', 0)
        earnings_growth = overview.get('growth', 0)
        sector = overview.get('sector', region)
        
        # Calculate enhanced FutureVest score
        try:
            pe = float(pe_ratio) if pe_ratio else None
            growth = float(earnings_growth) if earnings_growth else None
            ps = overview.get('ps_ratio')
            ps = float(ps) if ps else None
            dividend = float(dividend_yield) if dividend_yield else None
            
            # Use enhanced scoring for better potential value assessment
            fv_score = enhanced_futurevest_score(
                pe_ratio=pe,
                ps_ratio=ps, 
                earnings_growth=growth,
                market_cap=market_cap,
                dividend_yield=dividend
            )
            
            # Fallback to safe simple scoring if enhanced fails
            if fv_score is None or fv_score == 0:
                fv_score = simple_futurevest_score_safe(pe, growth)
                
        except Exception as e:
            print(f"[WARN] Failed to calculate FutureVest score for {symbol}: {e}")
            # Safe fallback scoring
            pe = float(pe_ratio) if pe_ratio else None
            growth = float(earnings_growth) if earnings_growth else None
            fv_score = simple_futurevest_score_safe(pe, growth)
            
        print(f"[INFO] Successfully processed {symbol} with score {fv_score}")
        
        detailed_results.append({
            'symbol': symbol,
            'name': name,
            'region': region,
            'currentPrice': current_price,
            'peRatio': pe_ratio,
            'dividendYield': dividend_yield,
            'marketCap': market_cap,
            'earningsGrowth': earnings_growth,
            'futureVestScore': fv_score,
            'sector': sector
        })
        
    print(f"[INFO] Returning {len(detailed_results)} detailed results")
    return jsonify(detailed_results)

@stocks_bp.route('/stock/<symbol>', methods=['GET'])
def get_stock(symbol):
    try:
        price = get_quote(symbol)
        overview = get_overview(symbol)

        if not price or not overview:
            raise ValueError("Invalid symbol or data missing")

        # Get company name
        company_name = None
        try:
            import yfinance as yf
            ticker = yf.Ticker(symbol)
            info = ticker.info
            company_name = info.get('longName') or info.get('shortName') or symbol
        except Exception:
            company_name = symbol

        # Calculate enhanced FutureVest score for better potential value assessment
        try:
            pe = float(overview['PE']) if overview['PE'] else None
            growth = float(overview['growth']) if overview['growth'] else None  
            ps = float(overview['ps_ratio']) if overview.get('ps_ratio') else None
            dividend = float(overview['dividendYield']) if overview.get('dividendYield') else None
            
            # Use enhanced scoring for comprehensive potential value assessment
            fv_score = enhanced_futurevest_score(
                pe_ratio=pe,
                ps_ratio=ps,
                earnings_growth=growth,
                market_cap=overview.get('marketCap'),
                dividend_yield=dividend
            )
            
            # Fallback to original complex scoring if enhanced fails
            if fv_score is None or fv_score == 0:
                pe_for_peg = float(overview['PE']) if overview['PE'] else None
                growth_for_peg = float(overview['growth']) * 100 if overview['growth'] else None  # Convert to percentage
                peg = pe_for_peg / growth_for_peg if pe_for_peg and growth_for_peg and growth_for_peg > 0 else None
                
                fv_score = calculate_stock_score(
                    pe_ratio=pe_for_peg,
                    ps_ratio=ps,
                    peg_ratio=peg,
                    pe_thresholds=DEFAULT_PE_THRESHOLDS,
                    ps_thresholds=DEFAULT_PS_THRESHOLDS,
                    peg_thresholds=DEFAULT_PEG_THRESHOLDS,
                    weights=DEFAULT_WEIGHTS
                )
                
            # Final fallback to safe simple scoring
            if fv_score is None or fv_score == 0:
                fv_score = simple_futurevest_score_safe(pe, growth)
                
        except Exception as e:
            print(f"[WARN] Failed to calculate enhanced FutureVest score for {symbol}: {e}")
            # Safe fallback
            pe = float(overview['PE']) if overview['PE'] else None
            growth = float(overview['growth']) if overview['growth'] else None
            fv_score = simple_futurevest_score_safe(pe, growth)

        return jsonify({
            'symbol': symbol,
            'companyName': company_name,
            'price': {
                'price': price['price'],
                'open': price['open'],
                'high': price['high'],
                'low': price['low'],
                'prev_close': price['prev_close'],
                'change': price['change'],
                'change_percent': price['change_percent'],
                'source': price['source']
            },
            'pe_ratio': overview['PE'],
            'dividend_yield': overview['dividendYield'],
            'market_cap': overview['marketCap'],
            'earnings_growth': overview['growth'],
            'fv_score': fv_score,
            'sector': overview['sector'],
            'sentiment': None,
            'source': overview.get('source', 'unknown')
        })

    except Exception as e:
        print(f"[ERROR] get_stock({symbol}):", e)
        return jsonify({'error': 'Unable to retrieve stock data'}), 400

@stocks_bp.route('/stock/<symbol>/chart', methods=['GET'])
def get_stock_chart(symbol):
    try:
        interval = request.args.get('interval', '1d')
        period = request.args.get('period', '1mo')
        valid_intervals = ['1m','2m','5m','15m','30m','60m','90m','1h','1d','5d','1wk','1mo','3mo']
        valid_periods = ['1d','5d','1mo','3mo','6mo','1y','2y','5y','10y','ytd','max']
        if interval not in valid_intervals:
            interval = '1d'
        if period not in valid_periods:
            period = '1mo'
        print(f"[INFO] get_time_series called with symbol={symbol}, interval={interval}, period={period}")
        data = get_time_series(symbol, interval=interval, period=period)
        print(f"[INFO] get_time_series returned {len(data) if data else 0} records")
        return jsonify(data)
    except Exception as e:
        import traceback
        print(f"[ERROR] get_stock_chart({symbol}): {e}")
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

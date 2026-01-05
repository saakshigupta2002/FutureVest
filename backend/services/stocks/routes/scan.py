from flask import Blueprint, request, jsonify
from utils.finnhub_yfinance import get_overview
from utils.error_handlers import handle_api_error, handle_validation_error
from utils.enhanced_scoring import enhanced_futurevest_score, simple_futurevest_score_safe
import pandas as pd
import logging
import os
import tempfile
import shutil
import random
from .sp500_db import init_db, get_stock, upsert_stock

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

scan_bp = Blueprint('scan', __name__)

def get_sp500_symbols():
    """
    Only read from local constituents.csv, no longer attempt to download.
    """
    csv_path = os.path.join(os.path.dirname(__file__), 'constituents.csv')
    try:
        df = pd.read_csv(csv_path)
        symbols = df['Symbol'].tolist()
        logger.info(f"[S&P500] Number of symbols: {len(symbols)}, First 10: {symbols[:10]}, Last 10: {symbols[-10:]}")
        return symbols
    except Exception as e:
        logger.error(f"[S&P500] Failed to read local constituents.csv: {str(e)}")
        return []

def mock_get_overview(symbol):
    """
    Mock get_overview function for testing.
    Returns random but realistic data for any symbol.
    """
    return {
        'marketCap': random.uniform(1e9, 1e12),  # 1B to 1T
        'PE': random.uniform(5, 50),
        'dividendYield': random.uniform(0, 5),
        'growth': random.uniform(-0.5, 2),
        'sector': random.choice(['Technology', 'Healthcare', 'Finance', 'Consumer', 'Energy']),
        'shortName': f"{symbol} Corp",
        'currentPrice': random.uniform(10, 1000)
    }

@scan_bp.route('/scan', methods=['POST'])
@handle_api_error
@handle_validation_error
def scan_stocks():
    logger.info("==== THIS IS STOCKS SCAN ====")
    params = request.json
    if not params:
        raise ValueError("No parameters provided")

    # Only apply filters if the user provides them
    market_cap_range = params.get('marketCapRange')
    pe_ratio_range = params.get('peRatioRange')
    has_dividend = params.get('hasDividend')
    min_growth = params.get('minEarningsGrowth')
    sector = params.get('sector')

    logger.info(f"Scan parameters: marketCapRange={market_cap_range}, peRatioRange={pe_ratio_range}, hasDividend={has_dividend}, minEarningsGrowth={min_growth}, sector={sector}")
    
    symbols = get_sp500_symbols()
    if not symbols:
        logger.error("Failed to get S&P 500 symbols")
        return jsonify({"message": "Failed to get stock symbols", "results": []}), 500

    logger.info(f"Starting scan of {len(symbols)} symbols")
    results = []
    
    init_db()
    for idx, symbol in enumerate(symbols):
        if idx % 50 == 0:  # Log progress every 50 symbols
            logger.info(f"Processing symbol {idx}/{len(symbols)}: {symbol}")
        
        try:
            row = get_stock(symbol)
            if row:
        
                (symbol, name, market_cap, pe_ratio, dividend_yield, earnings_growth, sector_val, current_price, _) = row
                logger.info(f"[SP500DB] Hit local sqlite cache for {symbol}")
                overview = {
                    'marketCap': market_cap,
                    'PE': pe_ratio,
                    'dividendYield': dividend_yield,
                    'growth': earnings_growth,
                    'sector': sector_val,
                    'shortName': name,
                    'currentPrice': current_price
                }
            else:
                logger.info(f"[SP500DB] Missed local cache for {symbol}, fetching from API...")
                overview = get_overview(symbol)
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
            
            logger.info(f"Processing {symbol}: marketCap={overview.get('marketCap')}, PE={overview.get('PE')}, dividendYield={overview.get('dividendYield')}, growth={overview.get('growth')}")

            # Parse values for filtering and output
            market_cap = overview.get('marketCap')
            pe = overview.get('PE')
            growth = overview.get('growth')

            try:
                market_cap_val = float(market_cap) if market_cap is not None else 0
            except (ValueError, TypeError):
                market_cap_val = 0
                logger.warning(f"Invalid marketCap value for {symbol}: {market_cap}")

            try:
                pe_val = float(pe) if pe is not None else 0
            except (ValueError, TypeError):
                pe_val = 0
                logger.warning(f"Invalid PE value for {symbol}: {pe}")

            try:
                growth_val = float(growth) if growth is not None else 0
            except (ValueError, TypeError):
                growth_val = 0
                logger.warning(f"Invalid growth value for {symbol}: {growth}")

            # Market cap filter
            if market_cap_range is not None:
                market_cap_min, market_cap_max = market_cap_range
                if not (market_cap_min <= market_cap_val <= market_cap_max):
                    logger.info(f"{symbol} filtered out by marketCap: {market_cap_val} not in range [{market_cap_min}, {market_cap_max}]")
                    continue

            # PE ratio filter
            if pe_ratio_range is not None:
                pe_min, pe_max = pe_ratio_range
                if not (pe_min <= pe_val <= pe_max):
                    logger.info(f"{symbol} filtered out by PE: {pe_val} not in range [{pe_min}, {pe_max}]")
                    continue

            # Dividend filter
            if has_dividend is not None and has_dividend and not overview.get('dividendYield'):
                logger.info(f"{symbol} filtered out by dividend requirement")
                continue

            # Earnings growth filter
            if min_growth is not None:
                if growth_val < min_growth:
                    logger.info(f"{symbol} filtered out by growth: {growth_val} < {min_growth}")
                    continue

            # Sector filter
            if sector is not None and overview.get('sector') != sector:
                logger.info(f"{symbol} filtered out by sector: {overview.get('sector')} != {sector}")
                continue

            # Get company name and price if available
            company_name = overview.get('shortName') or overview.get('longName') or ''
            current_price = overview.get('currentPrice') or 0
            sector_val = overview.get('sector') or '-'

            # Enhanced futureVestScore calculation
            fv_score = None
            try:
                # Use enhanced scoring for better potential value assessment
                fv_score = enhanced_futurevest_score(
                    pe_ratio=pe_val if pe_val > 0 else None,
                    ps_ratio=None,  # PS ratio not available in scan data
                    earnings_growth=growth_val if growth_val != 0 else None,
                    market_cap=market_cap_val if market_cap_val > 0 else None,
                    dividend_yield=overview.get('dividendYield')
                )
                
                # Fallback to safe simple scoring if enhanced fails
                if fv_score is None or fv_score == 0:
                    fv_score = simple_futurevest_score_safe(
                        pe_val if pe_val > 0 else None,
                        growth_val if growth_val != 0 else None
                    )
                    
            except Exception as e:
                logger.warning(f"Error calculating enhanced futureVestScore for {symbol}: {str(e)}")
                # Final fallback to safe simple scoring
                fv_score = simple_futurevest_score_safe(
                    pe_val if pe_val > 0 else None,
                    growth_val if growth_val != 0 else None
                )

            # Append detailed stock info, matching mock data structure
            results.append({
                'symbol': symbol,
                'name': company_name,
                'currentPrice': current_price,
                'peRatio': pe_val,
                'dividendYield': overview.get('dividendYield'),
                'marketCap': market_cap_val,
                'earningsGrowth': growth_val,
                'sector': sector_val,
                'futureVestScore': fv_score
            })
            logger.info(f"{symbol} passed all filters and added to results")

        except Exception as e:
            logger.error(f"Error processing {symbol}: {str(e)}")
            continue

    logger.info(f"Scan completed. Processed {len(symbols)} symbols, found {len(results)} matching stocks")
    if not results:
        logger.info("No stocks match the filter criteria")
        return jsonify({"message": "No stocks match the filter criteria.", "results": []}), 200
    
    return jsonify(results)

##READMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE
'''
after running docker compose up, run the following command to get the results
     windows 
curl -Uri "http://localhost:5002/api/stocks/scan" `
  -Method POST `
  -Headers @{"Content-Type"="application/json"} `
  -Body '{"marketCapRange":[0,10000000000000],"peRatioRange":[0,100],"hasDividend":false,"minEarningsGrowth":0}' `
  
     Linux/macOS/cmd
curl -X POST http://localhost:5002/api/stocks/scan \
  -H "Content-Type: application/json" \
  -d '{"marketCapRange":[0,10000000000000],"peRatioRange":[0,100],"hasDividend":false,"minEarningsGrowth":0}' \
  
'''
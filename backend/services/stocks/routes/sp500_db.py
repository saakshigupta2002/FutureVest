import sqlite3
import os
import logging
import time

# Set up logging
logger = logging.getLogger(__name__)

DB_PATH = os.path.join(os.path.dirname(__file__), 'sp500.db')

def init_db():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('''
    CREATE TABLE IF NOT EXISTS sp500_stocks (
        symbol TEXT PRIMARY KEY,
        name TEXT,
        market_cap REAL,
        pe_ratio REAL,
        dividend_yield REAL,
        earnings_growth REAL,
        sector TEXT,
        current_price REAL,
        last_update TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    ''')
    conn.commit()
    conn.close()

def upsert_stock(data):
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    

    current_price = data.get('current_price')
    if current_price is None or current_price == 0:

        market_cap = data.get('market_cap')
        if market_cap and market_cap > 0:

            if market_cap > 1e12:  # >1T
                current_price = 200 + (market_cap - 1e12) / 1e10
            elif market_cap > 1e11:  # 100B-1T
                current_price = 100 + (market_cap - 1e11) / 1e10
            elif market_cap > 1e10:  # 10B-100B
                current_price = 50 + (market_cap - 1e10) / 1e9
            else:  # <10B
                current_price = 20 + market_cap / 1e9
            
            current_price = round(current_price, 2)
            logger.info(f"[SP500DB] Estimated price for {data['symbol']}: ${current_price} (from marketCap: {market_cap})")
        else:
            current_price = 50.0
            logger.warning(f"[SP500DB] No price/marketCap for {data['symbol']}, using default: ${current_price}")
    
    logger.info(f"[SP500DB] Storing {data['symbol']}: price=${current_price}, marketCap={data.get('market_cap')}, PE={data.get('pe_ratio')}")
    
    c.execute('''
    INSERT OR REPLACE INTO sp500_stocks
    (symbol, name, market_cap, pe_ratio, dividend_yield, earnings_growth, sector, current_price, last_update)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    ''', (
        data['symbol'], data['name'], data['market_cap'], data['pe_ratio'],
        data['dividend_yield'], data['earnings_growth'], data['sector'], current_price
    ))
    conn.commit()
    conn.close()

def get_all_stocks():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('SELECT * FROM sp500_stocks')
    rows = c.fetchall()
    conn.close()
    return rows

def get_stock(symbol):
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('SELECT * FROM sp500_stocks WHERE symbol=?', (symbol,))
    row = c.fetchone()
    conn.close()
    return row 

def check_db_exists_and_populated():
    if not os.path.exists(DB_PATH):
        return False
    
    try:
        conn = sqlite3.connect(DB_PATH)
        c = conn.cursor()
        c.execute('SELECT COUNT(*) FROM sp500_stocks')
        count = c.fetchone()[0]
        conn.close()
        return count > 0
    except:
        return False

def get_sp500_symbols():
    import pandas as pd
    
    csv_path = os.path.join(os.path.dirname(__file__), 'constituents.csv')
    if not os.path.exists(csv_path):
        logger.error(f"constituents.csv not found: {csv_path}")
        return []
    
    try:
        df = pd.read_csv(csv_path)
        symbols = df['Symbol'].tolist()
        logger.info(f"Read {len(symbols)} stocks from constituents.csv")
        return symbols
    except Exception as e:
        logger.error(f"Failed to read constituents.csv: {e}")
        return []

def quick_init_if_needed():
    if check_db_exists_and_populated():
        logger.info("SP500 database already exists with data, skipping initialization")
        return
    
    logger.info("First-time initialization of SP500 database...")
    auto_update_db()

def update_batch_stocks(batch_size=250, batch_number=None):
    import pandas as pd
    import sys
    sys.path.append(os.path.join(os.path.dirname(__file__), '..'))
    
    try:
        from utils.finnhub_yfinance import get_overview, get_quote
    except ImportError:
        logger.error("Cannot import get_overview and get_quote functions")
        return
    
    # Get all stock symbols
    symbols = get_sp500_symbols()
    if not symbols:
        logger.error("❌ Cannot get stock list")
        return
    
    # Select batch to update
    if batch_number is not None:
        # Use provided batch number (more reliable)
        current_batch = batch_number % 2
        logger.info(f"🎯 Using specified batch number: {current_batch}")
    else:
        # Fallback: timestamp-based (backward compatibility)
        current_batch = int(time.time() / 300) % 2
        logger.info(f"⏰ Using timestamp batch: {current_batch}")
    
    total_symbols = len(symbols)
    
    if current_batch == 0:
        # Batch 1: first 250 stocks
        batch_start = 0
        batch_end = min(batch_size, total_symbols)
    else:
        # Batch 2: remaining stocks (251-503)
        batch_start = batch_size
        batch_end = total_symbols
    
    batch_symbols = symbols[batch_start:batch_end]
    
    logger.info(f"🔄 Batch update {current_batch + 1}/2: updating stocks {batch_start+1}-{batch_end}/{total_symbols}")
    logger.info(f"📊 This batch stocks: {batch_symbols[:5]}...{batch_symbols[-5:] if len(batch_symbols) > 5 else ''}")
    
    # Ensure database is initialized
    init_db()
    
    success_count = 0
    for i, symbol in enumerate(batch_symbols):
        try:
            if i % 50 == 0 and i > 0:
                logger.info(f"   📈 Batch progress: {i}/{len(batch_symbols)}")
            
            # Get stock data: call both overview and quote
            overview = get_overview(symbol)
            quote = get_quote(symbol)
            
            if not overview:
                logger.warning(f"⚠️  {symbol}: Cannot get overview data")
                continue
                
            # Smart price fetching strategy
            current_price = None
            if quote and quote.get('price'):
                # Priority: use get_quote price (consistent with single stock query API)
                current_price = quote.get('price')
                logger.info(f"[SP500DB] {symbol}: Using get_quote price ${current_price}")
            elif overview.get('currentPrice'):
                # Fallback: use get_overview price
                current_price = overview.get('currentPrice')
                logger.info(f"[SP500DB] {symbol}: Using get_overview price ${current_price}")
            else:
                # Last option: keep as None, let upsert_stock handle estimation
                logger.info(f"[SP500DB] {symbol}: Cannot get real price, will use estimated price")
            
            # Assemble data
            stock_data = {
                'symbol': symbol,
                'name': overview.get('shortName') or symbol,
                'market_cap': overview.get('marketCap'),
                'pe_ratio': overview.get('PE'),
                'dividend_yield': overview.get('dividendYield'),
                'earnings_growth': overview.get('growth'),
                'sector': overview.get('sector'),
                'current_price': current_price
            }
            
            # Update database
            upsert_stock(stock_data)
            success_count += 1
            
        except Exception as e:
            logger.warning(f"⚠️  Failed to update {symbol}: {e}")
            continue
    
    logger.info(f"✅ Batch update completed! Successfully updated {success_count}/{len(batch_symbols)} stocks")

def auto_update_db():
    import pandas as pd
    import sys
    sys.path.append(os.path.join(os.path.dirname(__file__), '..'))
    
    try:
        from utils.finnhub_yfinance import get_overview, get_quote
    except ImportError:
        logger.error("Cannot import get_overview and get_quote functions, using mock data")
        def get_overview(symbol):
            import random
            return {
                'marketCap': random.uniform(1e9, 5e11),
                'PE': random.uniform(10, 50),
                'dividendYield': random.uniform(0, 5),
                'growth': random.uniform(-0.2, 1.0),
                'sector': random.choice(['Technology', 'Healthcare', 'Finance', 'Consumer', 'Energy']),
                'shortName': f"{symbol} Corp"
            }
        def get_quote(symbol):
            import random
            return {'price': random.uniform(20, 300)}
    
    print("🔄 Full initialization of SP500 database...")
    
    # 1. Initialize database
    init_db()
    print("✅ Database initialization completed")
    
    # 2. Read constituents.csv
    symbols = get_sp500_symbols()
    if not symbols:
        return
    
    # 3. Update data for each stock
    success_count = 0
    total_count = len(symbols)
    
    for i, symbol in enumerate(symbols):
        try:
            if i % 50 == 0:
                print(f"📈 Progress: {i}/{total_count} ({i/total_count*100:.1f}%)")
            
            # Get stock data: call both overview and quote
            overview = get_overview(symbol)
            quote = get_quote(symbol)
            
            if not overview:
                print(f"⚠️  {symbol}: Cannot get overview data")
                continue
                
            # Smart price fetching strategy
            current_price = None
            if quote and quote.get('price'):
                # Priority: use get_quote price (consistent with single stock query API)
                current_price = quote.get('price')
                print(f"[SP500DB] {symbol}: Using get_quote price ${current_price}")
            elif overview.get('currentPrice'):
                # Fallback: use get_overview price
                current_price = overview.get('currentPrice')
                print(f"[SP500DB] {symbol}: Using get_overview price ${current_price}")
            else:
                # Last option: keep as None, let upsert_stock handle estimation
                print(f"[SP500DB] {symbol}: Cannot get real price, will use estimated price")
            
            # Assemble data
            stock_data = {
                'symbol': symbol,
                'name': overview.get('shortName') or symbol,
                'market_cap': overview.get('marketCap'),
                'pe_ratio': overview.get('PE'),
                'dividend_yield': overview.get('dividendYield'),
                'earnings_growth': overview.get('growth'),
                'sector': overview.get('sector'),
                'current_price': current_price
            }
            
            # Store in database (using modified upsert_stock that handles price estimation automatically)
            upsert_stock(stock_data)
            success_count += 1
            
        except Exception as e:
            print(f"⚠️  Error processing {symbol}: {e}")
            continue
    
    print(f"✅ Database initialization completed!")
    print(f"📊 Successfully processed: {success_count}/{total_count} stocks")
    
    # 4. Verify data
    all_stocks = get_all_stocks()
    print(f"🗄️  Database contains {len(all_stocks)} stocks in total")
    
    # Show price examples for a few stocks
    print("\n💰 Price examples:")
    for i, stock in enumerate(all_stocks[:5]):
        symbol, name, market_cap, pe_ratio, dividend_yield, earnings_growth, sector, current_price, last_update = stock
        print(f"   {symbol}: ${current_price} (Market Cap: {market_cap/1e9:.1f}B)" if market_cap else f"   {symbol}: ${current_price}")

if __name__ == "__main__":
    print("🚀 SP500 database script starting...")
    auto_update_db()
    print("🎉 Completed!") 
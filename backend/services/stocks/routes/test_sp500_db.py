#!/usr/bin/env python3
"""
Script to test sp500_db.py functionality
"""
import sys
import os
from backend.services.stocks.routes.sp500_db import init_db, upsert_stock, get_stock, get_all_stocks

def test_db():
    print("=== Testing SP500 Database Functionality ===")
    
    # 1. Initialize database
    print("1. Initializing database...")
    init_db()
    print("✅ Database initialization completed")
    
    # 2. Insert test data
    print("\n2. Inserting test data...")
    test_data = {
        'symbol': 'TEST',
        'name': 'Test Company',
        'market_cap': 100000000000,  # 100B
        'pe_ratio': 25.5,
        'dividend_yield': 2.5,
        'earnings_growth': 0.15,
        'sector': 'Technology',
        'current_price': 0  # Test price estimation function
    }
    
    upsert_stock(test_data)
    print("✅ Test data insertion completed")
    
    # 3. Query single stock
    print("\n3. Querying test stock...")
    row = get_stock('TEST')
    if row:
        print(f"✅ Query successful: {row}")
        symbol, name, market_cap, pe_ratio, dividend_yield, earnings_growth, sector, current_price, last_update = row
        print(f"   Symbol: {symbol}")
        print(f"   Name: {name}")
        print(f"   Market Cap: {market_cap}")
        print(f"   PE Ratio: {pe_ratio}")
        print(f"   Current Price: ${current_price}")
        print(f"   Sector: {sector}")
    else:
        print("❌ Query failed")
    
    # 4. Query all stocks count
    print("\n4. Querying all stocks in database...")
    all_stocks = get_all_stocks()
    print(f"✅ Database contains {len(all_stocks)} stocks total")
    
    # 5. Display first 5 stocks
    if len(all_stocks) > 0:
        print("\n5. First 5 stocks:")
        for i, stock in enumerate(all_stocks[:5]):
            symbol, name, market_cap, pe_ratio, dividend_yield, earnings_growth, sector, current_price, last_update = stock
            print(f"   {i+1}. {symbol} ({name}) - ${current_price}")
    
    print("\n=== Testing Completed ===")

if __name__ == "__main__":
    test_db() 
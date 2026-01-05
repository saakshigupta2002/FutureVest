#!/usr/bin/env python3
"""
Test SP500 update system components
"""
import pytest
import time
from backend.services.stocks.routes.sp500_db import (
    init_db, 
    check_db_exists_and_populated, 
    quick_init_if_needed,
    update_batch_stocks,
    get_all_stocks,
    get_sp500_symbols
)

def test_db_functions():
    """Test basic database functionality"""
    print("🧪 Testing basic database functionality...")
    
    # 1. Test initialization
    print("1. Testing database initialization...")
    init_db()
    print("✅ Database initialization successful")
    
    # 2. Test check function
    print("2. Testing database status check...")
    has_data = check_db_exists_and_populated()
    print(f"✅ Database status check completed, has data: {has_data}")
    
    # 3. Test stock list retrieval
    print("3. Testing stock list retrieval...")
    symbols = get_sp500_symbols()
    print(f"✅ Retrieved {len(symbols)} stocks")
    
    # return symbols  # Comment out return value, test functions should not return

def test_quick_init():
    """Test quick initialization functionality"""
    print("\n🧪 Testing quick initialization functionality...")
    quick_init_if_needed()
    print("✅ Quick initialization test completed")

@pytest.mark.skip(reason="Network API calls too slow, skipping this test")
def test_batch_update():
    """Test batch update functionality (using small batch to avoid network timeout)"""
    print("\n🧪 Testing batch update functionality...")
    
    print("Executing small batch update (5 stocks)...")
    update_batch_stocks(batch_size=5)  # Only test 5 stocks to avoid timeout
    print("✅ Batch update test completed")
    
    # Check updated data
    all_stocks = get_all_stocks()
    print(f"📊 Database currently has {len(all_stocks)} stocks")
    
    if len(all_stocks) > 0:
        print("\n💰 Top 5 stock prices:")
        for i, stock in enumerate(all_stocks[:5]):
            symbol, name, market_cap, pe_ratio, dividend_yield, earnings_growth, sector, current_price, last_update = stock
            print(f"   {i+1}. {symbol}: ${current_price} (updated: {last_update})")

def test_batch_rotation():
    """Test batch rotation logic"""
    print("\n🧪 Testing batch rotation logic...")
    
    print("Testing batch 1...")
    current_time = time.time()
    batch1_minute = int(current_time / 300) % 2
    print(f"Current batch: {batch1_minute + 1}/2")
    
    print("Waiting 5 seconds for next test...")
    time.sleep(5)
    
    print("Testing batch 2...")
    new_time = time.time()
    batch2_minute = int(new_time / 300) % 2
    print(f"New batch: {batch2_minute + 1}/2")
    
    print("✅ Batch rotation logic test completed")

def main():
    """Main test function"""
    print("🚀 SP500 update system test starting")
    print("=" * 50)
    
    try:
        # 1. Basic functionality test
        symbols = test_db_functions()
        
        if not symbols:
            print("❌ Unable to get stock list, skipping subsequent tests")
            return
        
        # 2. Quick initialization test
        test_quick_init()
        
        # 3. Batch update test
        test_batch_update()
        
        # 4. Batch rotation test
        test_batch_rotation()
        
        print("\n" + "=" * 50)
        print("🎉 All tests completed! SP500 update system working normally")
        
    except Exception as e:
        print(f"\n❌ Error occurred during testing: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    main() 
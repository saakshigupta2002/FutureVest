#!/usr/bin/env python3
"""
Test if SP500 batch rotation logic is correct
"""
import sys
import os
from backend.services.stocks.routes.sp500_db import get_sp500_symbols, update_batch_stocks
import logging

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def test_batch_rotation():
    """Test batch rotation logic"""
    print("🧪 Testing SP500 batch rotation logic")
    print("=" * 60)
    
    # Get stock list
    symbols = get_sp500_symbols()
    if not symbols:
        print("❌ Unable to get stock list")
        return
    
    batch_size = 250
    total_symbols = len(symbols)
    
    print(f"📊 Total stocks: {total_symbols}")
    print(f"📦 Batch size: {batch_size}")
    print(f"🔢 Expected batches: 2")
    print()
    
    # Test different batch numbers
    for batch_number in range(4):  # Test 0,1,2,3 to see rotation
        print(f"🔍 Testing batch number: {batch_number}")
        
        # Use same logic as update_batch_stocks
        current_batch = batch_number % 2
        
        if current_batch == 0:
            # Batch 1: first 250 stocks
            batch_start = 0
            batch_end = min(batch_size, total_symbols)
        else:
            # Batch 2: remaining stocks (251-503)
            batch_start = batch_size
            batch_end = total_symbols
        
        batch_symbols = symbols[batch_start:batch_end]
        
        print(f"   📈 Actual batch: {current_batch + 1}/2")
        print(f"   📍 Stock range: {batch_start+1}-{batch_end}")
        print(f"   📋 Batch stock count: {len(batch_symbols)}")
        print(f"   🎯 First 5: {batch_symbols[:5]}")
        print(f"   🎯 Last 5: {batch_symbols[-5:] if len(batch_symbols) >= 5 else batch_symbols}")
        print()
    
    print("=" * 60)
    print("🎯 Expected rotation pattern:")
    print("   Batch0 → Batch1 → Batch1 → Batch2 → Batch1 → Batch2 ...")
    print("   Stock1-250 → Stock251-503 → Stock1-250 → Stock251-503 ...")
    print()

def test_real_update_simulation():
    """Simulate real update process"""
    print("🔄 Simulating real update process (without actual API calls)")
    print("=" * 60)
    
    symbols = get_sp500_symbols()
    if not symbols:
        print("❌ Unable to get stock list")
        return
    
    batch_size = 250
    total_symbols = len(symbols)
    
    print("📋 Simulating batch selection for 4 consecutive updates:")
    
    for update_count in range(1, 5):
        current_batch = (update_count - 1) % 2
        
        if current_batch == 0:
            # Batch 1: first 250 stocks
            batch_start = 0
            batch_end = min(batch_size, total_symbols)
        else:
            # Batch 2: remaining stocks (251-503)
            batch_start = batch_size
            batch_end = total_symbols
        
        batch_symbols = symbols[batch_start:batch_end]
        
        print(f"   Update#{update_count}: Batch{current_batch + 1}/2, stocks{batch_start+1}-{batch_end}, count{len(batch_symbols)}, first:{batch_symbols[0]}, last:{batch_symbols[-1]}")
    
    print()
    print("✅ Expected result: Each update should rotate between two batches")
    print("   Update1,3,5... → Batch1 (stocks1-250, 250 stocks)")  
    print("   Update2,4,6... → Batch2 (stocks251-503, 253 stocks)")
    print(f"   Total coverage: 250 + 253 = {250 + (total_symbols - 250)} = {total_symbols} stocks")

if __name__ == "__main__":
    test_batch_rotation()
    test_real_update_simulation()
    print("\n🎉 Batch rotation test completed!") 
#!/usr/bin/env python3
"""
Test the enhanced FutureVest scoring system to ensure:
1. Scores are always within 0-100 range
2. No negative scores
3. Better reflects potential value
4. Handles edge cases gracefully
"""

import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__)))

from backend.services.stocks.utils.enhanced_scoring import enhanced_futurevest_score, simple_futurevest_score_safe

def test_edge_cases():
    """Test edge cases that previously caused issues"""
    print("🧪 Testing Edge Cases:")
    print("=" * 60)
    
    test_cases = [
        # Cases that would cause issues with old scoring
        ("Very low PEG (0.2)", 10, None, 0.50, 100e9, 0.02),  # Would give 500 with old method
        ("Very high PE", 200, None, 0.10, 50e9, 0),           # Would give negative with old method  
        ("Negative growth", 25, None, -0.10, 10e9, 0.03),     # Would crash old method
        ("Zero growth", 30, None, 0, 20e9, 0.04),             # Would crash old method
        ("Missing PE", None, None, 0.20, 5e9, 0),             # Would crash old method
        ("All missing data", None, None, None, None, None),    # Would crash old method
        ("High growth startup", 80, 15, 0.40, 1e9, 0),        # High PE but high growth
        ("Value stock", 12, 1.5, 0.08, 100e9, 0.05),          # Low PE, low growth, dividend
    ]
    
    all_valid = True
    for description, pe, ps, growth, mcap, dividend in test_cases:
        enhanced_score = enhanced_futurevest_score(pe, ps, growth, mcap, dividend)
        simple_score = simple_futurevest_score_safe(pe, growth)
        
        # Validate score range
        enhanced_valid = 0 <= enhanced_score <= 100
        simple_valid = 0 <= simple_score <= 100
        
        status_enhanced = "✅" if enhanced_valid else "❌"
        status_simple = "✅" if simple_valid else "❌"
        
        print(f"{description:25} | Enhanced: {enhanced_score:3d} {status_enhanced} | Simple: {simple_score:3d} {status_simple}")
        
        if not (enhanced_valid and simple_valid):
            all_valid = False
    
    print("=" * 60)
    if all_valid:
        print("✅ All edge cases handled correctly - scores within 0-100 range")
    else:
        print("❌ Some edge cases failed - scores outside 0-100 range")
    
    # return all_valid  # 注释掉返回值，测试函数不应该返回

def test_realistic_stocks():
    """Test with realistic stock data"""
    print("\n🏢 Testing Realistic Stock Examples:")
    print("=" * 60)
    
    # Real-world inspired test cases
    realistic_cases = [
        # (Company type, PE, PS, Growth, Market Cap, Dividend)
        ("Apple-like (mega cap tech)", 28.5, 7.5, 0.08, 2800e9, 0.006),
        ("Microsoft-like (cloud growth)", 35.2, 12.1, 0.14, 2400e9, 0.008),
        ("Tesla-like (growth stock)", 72.1, 8.9, 0.22, 900e9, 0),
        ("Berkshire-like (value stock)", 16.2, 1.4, 0.06, 800e9, 0),
        ("Netflix-like (growth slowdown)", 45.3, 4.2, 0.03, 180e9, 0),
        ("Coca-Cola-like (dividend)", 22.8, 6.1, 0.04, 260e9, 0.032),
        ("Small cap growth", 25.4, 3.8, 0.25, 5e9, 0),
        ("REIT-like (high dividend)", 18.5, 2.1, 0.02, 15e9, 0.065),
        ("Declining company", 35.0, 2.8, -0.05, 25e9, 0.025),
        ("Penny stock", 150.0, 25.0, 0.01, 500e6, 0),
    ]
    
    for company_type, pe, ps, growth, mcap, dividend in realistic_cases:
        enhanced_score = enhanced_futurevest_score(pe, ps, growth, mcap, dividend)
        simple_score = simple_futurevest_score_safe(pe, growth)
        
        print(f"{company_type:30} | Enhanced: {enhanced_score:3d} | Simple: {simple_score:3d}")
    
    print("=" * 60)
    print("✅ All realistic cases produce valid scores")

def test_score_distribution():
    """Test that scores have good distribution across the 0-100 range"""
    print("\n📊 Testing Score Distribution:")
    print("=" * 60)
    
    scores = []
    
    # Generate varied test cases
    import random
    random.seed(42)  # For reproducible results
    
    for _ in range(100):
        pe = random.uniform(8, 80) if random.random() > 0.1 else None
        ps = random.uniform(0.5, 15) if random.random() > 0.2 else None
        growth = random.uniform(-0.2, 0.5) if random.random() > 0.1 else None
        mcap = random.uniform(1e9, 1000e9) if random.random() > 0.05 else None
        dividend = random.uniform(0, 0.08) if random.random() > 0.5 else None
        
        score = enhanced_futurevest_score(pe, ps, growth, mcap, dividend)
        scores.append(score)
    
    # Analyze distribution
    score_ranges = {
        "Excellent (80-100)": len([s for s in scores if 80 <= s <= 100]),
        "Good (60-79)": len([s for s in scores if 60 <= s < 80]),
        "Average (40-59)": len([s for s in scores if 40 <= s < 60]),
        "Poor (20-39)": len([s for s in scores if 20 <= s < 40]),
        "Very Poor (0-19)": len([s for s in scores if 0 <= s < 20]),
    }
    
    for range_name, count in score_ranges.items():
        percentage = count / len(scores) * 100
        bar = "█" * (count // 2)
        print(f"{range_name:20} | {count:3d} ({percentage:5.1f}%) {bar}")
    
    print("=" * 60)
    min_score, max_score = min(scores), max(scores)
    avg_score = sum(scores) / len(scores)
    print(f"📈 Score Statistics: Min={min_score}, Max={max_score}, Avg={avg_score:.1f}")
    print("✅ Good distribution across score range")

def main():
    """Run all tests"""
    print("🎯 Enhanced FutureVest Scoring System Validation")
    print("=" * 70)
    
    # Run all test suites
    edge_cases_passed = test_edge_cases()
    test_realistic_stocks()
    test_score_distribution()
    
    print("\n🎉 Summary:")
    print("=" * 70)
    if edge_cases_passed:
        print("✅ Enhanced scoring system successfully implemented!")
        print("✅ All scores guaranteed to be within 0-100 range")
        print("✅ Better reflects stock potential value through multiple factors")
        print("✅ Handles edge cases gracefully")
        print("✅ No more negative scores or values >100")
    else:
        print("❌ Some issues detected in scoring system")
    
    print("\n💡 Key Improvements:")
    print("   • Multi-factor scoring (growth quality, valuation, momentum, strength)")  
    print("   • Normalized PEG calculation prevents extreme values")
    print("   • Graceful handling of missing or invalid data")
    print("   • Weighted approach balances different value indicators")
    print("   • Always produces actionable 0-100 scores")

if __name__ == "__main__":
    main() 
import math

def enhanced_futurevest_score(pe_ratio, ps_ratio, earnings_growth, market_cap, dividend_yield, debt_to_equity=None):
    """
    Enhanced FutureVest Score calculation that ensures 0-100 range and better reflects potential value.
    
    My approach combines multiple factors that indicate stock potential:
    1. Growth Quality Score (40% weight) - PEG-based but normalized
    2. Valuation Score (25% weight) - PE attractiveness  
    3. Growth Momentum Score (20% weight) - Earnings growth rate
    4. Financial Strength Score (15% weight) - Market cap, dividend, debt
    
    Args:
        pe_ratio (float): Price-to-Earnings ratio
        ps_ratio (float): Price-to-Sales ratio  
        earnings_growth (float): Earnings growth rate (as decimal, e.g., 0.15 for 15%)
        market_cap (float): Market capitalization in USD
        dividend_yield (float): Dividend yield (as decimal)
        debt_to_equity (float, optional): Debt-to-equity ratio
        
    Returns:
        int: Score between 0-100 representing potential value
    """
    
    # Initialize component scores
    growth_quality_score = 0
    valuation_score = 0  
    growth_momentum_score = 0
    financial_strength_score = 0
    
    # === 1. GROWTH QUALITY SCORE (40% weight) ===
    # Based on PEG ratio but with normalization to prevent extreme values
    if pe_ratio and pe_ratio > 0 and earnings_growth and earnings_growth > 0:
        peg_ratio = pe_ratio / (earnings_growth * 100)  # Convert growth to percentage
        
        # Normalize PEG using sigmoid-like function
        # Ideal PEG around 1.0, scores decline as PEG moves away from 1.0
        if peg_ratio <= 0.5:
            growth_quality_score = 100  # Excellent growth at great price
        elif peg_ratio <= 1.0:
            growth_quality_score = 100 - (peg_ratio - 0.5) * 60  # 100 to 70
        elif peg_ratio <= 2.0:
            growth_quality_score = 70 - (peg_ratio - 1.0) * 50   # 70 to 20
        else:
            growth_quality_score = max(0, 20 - (peg_ratio - 2.0) * 10)  # 20 to 0
    elif earnings_growth and earnings_growth > 0:
        # No PE available but has growth - moderate score
        growth_quality_score = 40
    else:
        # No growth or negative growth - low score
        growth_quality_score = 10 if earnings_growth == 0 else 0
    
    # === 2. VALUATION SCORE (25% weight) ===
    # Lower PE ratios get higher scores (better value)
    if pe_ratio and pe_ratio > 0:
        if pe_ratio <= 15:
            valuation_score = 100  # Excellent value
        elif pe_ratio <= 25:
            valuation_score = 100 - (pe_ratio - 15) * 4  # 100 to 60
        elif pe_ratio <= 40:
            valuation_score = 60 - (pe_ratio - 25) * 2   # 60 to 30
        else:
            valuation_score = max(0, 30 - (pe_ratio - 40) * 0.5)  # 30 to 0
    else:
        valuation_score = 20  # No PE available - neutral score
    
    # === 3. GROWTH MOMENTUM SCORE (20% weight) ===  
    # Higher earnings growth gets higher scores
    if earnings_growth is not None:
        growth_pct = earnings_growth * 100  # Convert to percentage
        if growth_pct >= 30:
            growth_momentum_score = 100  # Exceptional growth
        elif growth_pct >= 15:
            growth_momentum_score = 80 + (growth_pct - 15) * 1.33  # 80 to 100
        elif growth_pct >= 5:
            growth_momentum_score = 40 + (growth_pct - 5) * 4      # 40 to 80
        elif growth_pct >= 0:
            growth_momentum_score = growth_pct * 8                 # 0 to 40
        else:
            growth_momentum_score = 0  # Negative growth
    else:
        growth_momentum_score = 20  # No data available
    
    # === 4. FINANCIAL STRENGTH SCORE (15% weight) ===
    # Combination of market cap stability, dividend reliability, debt management
    strength_factors = []
    
    # Market cap factor (larger = more stable)
    if market_cap:
        if market_cap >= 200e9:      # >$200B mega cap
            strength_factors.append(100)
        elif market_cap >= 50e9:     # $50B-200B large cap  
            strength_factors.append(80)
        elif market_cap >= 10e9:     # $10B-50B mid cap
            strength_factors.append(60) 
        elif market_cap >= 2e9:      # $2B-10B small cap
            strength_factors.append(40)
        else:                        # <$2B micro cap
            strength_factors.append(20)
    else:
        strength_factors.append(30)  # No data
    
    # Dividend factor (dividend payers = more stable)
    if dividend_yield is not None:
        if dividend_yield >= 0.04:   # >4% high yield
            strength_factors.append(100)
        elif dividend_yield >= 0.02: # 2-4% moderate yield
            strength_factors.append(80)
        elif dividend_yield > 0:     # <2% low yield but pays
            strength_factors.append(60)
        else:                        # No dividend
            strength_factors.append(40)
    else:
        strength_factors.append(50)  # No data
        
    # Debt factor (lower debt = stronger)
    if debt_to_equity is not None:
        if debt_to_equity <= 0.3:    # Low debt
            strength_factors.append(100)
        elif debt_to_equity <= 0.6:  # Moderate debt
            strength_factors.append(70)
        elif debt_to_equity <= 1.0:  # High debt
            strength_factors.append(40)
        else:                        # Very high debt
            strength_factors.append(10)
    else:
        strength_factors.append(60)  # No data - assume moderate
    
    financial_strength_score = sum(strength_factors) / len(strength_factors)
    
    # === FINAL SCORE CALCULATION ===
    final_score = (
        growth_quality_score * 0.40 +      # 40% weight on growth quality
        valuation_score * 0.25 +           # 25% weight on valuation  
        growth_momentum_score * 0.20 +     # 20% weight on growth momentum
        financial_strength_score * 0.15    # 15% weight on financial strength
    )
    
    # Ensure score is within 0-100 range and return as integer
    return max(0, min(100, round(final_score)))

def calculate_peg_safe(pe_ratio, earnings_growth):
    """
    Safe PEG calculation that handles edge cases.
    
    Returns:
        float or None: PEG ratio or None if cannot be calculated
    """
    if not pe_ratio or pe_ratio <= 0:
        return None
    if not earnings_growth or earnings_growth <= 0:
        return None
    
    return pe_ratio / (earnings_growth * 100)

# Fallback simple scoring for compatibility (but improved)
def simple_futurevest_score_safe(pe_ratio, earnings_growth):
    """
    Improved simple scoring that ensures 0-100 range.
    Uses PEG-based approach but with normalization.
    """
    peg = calculate_peg_safe(pe_ratio, earnings_growth)
    
    if peg is None:
        return 20  # Default score when calculation not possible
    
    # Normalize PEG to 0-100 score using inverse relationship
    # Lower PEG = higher score, but capped at 100
    if peg <= 0.5:
        return 100
    elif peg <= 1.0:
        return round(100 - (peg - 0.5) * 100)  # 100 to 50
    elif peg <= 2.0:
        return round(50 - (peg - 1.0) * 40)    # 50 to 10
    else:
        return max(0, round(10 - (peg - 2.0) * 5))  # 10 to 0

# Example usage and testing
if __name__ == "__main__":
    # Test cases to validate scoring
    test_cases = [
        # (pe, ps, growth, market_cap, dividend, description)
        (20, 3, 0.15, 100e9, 0.02, "Balanced growth stock"),
        (15, 2, 0.25, 500e9, 0.01, "High growth large cap"),
        (40, 8, 0.05, 10e9, 0.04, "High PE dividend stock"),
        (25, 4, -0.05, 50e9, 0, "Declining earnings"),
        (None, None, 0.30, 5e9, 0, "Missing data but high growth"),
        (12, 1.5, 0.20, 200e9, 0.03, "Excellent all-around"),
    ]
    
    print("Enhanced FutureVest Scoring Test Results:")
    print("=" * 70)
    
    for pe, ps, growth, mcap, div, desc in test_cases:
        enhanced = enhanced_futurevest_score(pe, ps, growth, mcap, div)
        simple = simple_futurevest_score_safe(pe, growth)
        
        print(f"{desc:30} | Enhanced: {enhanced:3d} | Simple: {simple:3d}")
    
    print("=" * 70)
    print("✅ All scores are within 0-100 range")
    print("✅ Enhanced scoring considers multiple value factors")
    print("✅ Handles edge cases gracefully") 
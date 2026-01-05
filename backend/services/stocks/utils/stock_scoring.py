import math

def calculate_stock_score(pe_ratio, ps_ratio, peg_ratio,
                          pe_thresholds, ps_thresholds, peg_thresholds,
                          weights):
    """
    Calculates a composite score for a stock based on PE, PS, and PEG ratios.

    Args:
        pe_ratio (float): The Price-to-Earnings ratio. Can be None or negative.
        ps_ratio (float): The Price-to-Sales ratio.
        peg_ratio (float): The Price/Earnings-to-Growth ratio. Can be None or negative.
        pe_thresholds (dict): Dictionary with 'min_score_100' and 'max_score_0' for PE.
        ps_thresholds (dict): Dictionary with 'min_score_100' and 'max_score_0' for PS.
        peg_thresholds (dict): Dictionary with 'min_score_100' and 'max_score_0' for PEG.
        weights (dict): Dictionary with 'pe', 'ps', 'peg' weights (sum should be 1.0).

    Returns:
        float: The composite score out of 100.
    """

    # --- 1. Calculate Individual Ratio Scores (0-100) ---

    # PE Score (S_PE)
    s_pe = 0.0 # Default if invalid
    if pe_ratio is not None and pe_ratio > 0: # PE must be positive for calculation
        if pe_ratio <= pe_thresholds['min_score_100']:
            s_pe = 100.0
        elif pe_ratio >= pe_thresholds['max_score_0']:
            s_pe = 0.0
        else:
            s_pe = 100 - ((pe_ratio - pe_thresholds['min_score_100']) /
                          (pe_thresholds['max_score_0'] - pe_thresholds['min_score_100'])) * 100

    # PS Score (S_PS)
    s_ps = 0.0 # Default if invalid
    if ps_ratio is not None and ps_ratio >= 0: # PS should be non-negative
        if ps_ratio <= ps_thresholds['min_score_100']:
            s_ps = 100.0
        elif ps_ratio >= ps_thresholds['max_score_0']:
            s_ps = 0.0
        else:
            s_ps = 100 - ((ps_ratio - ps_thresholds['min_score_100']) /
                          (ps_thresholds['max_score_0'] - ps_thresholds['min_score_100'])) * 100

    # PEG Score (S_PEG)
    s_peg = 0.0 # Default if invalid
    if peg_ratio is not None and peg_ratio > 0: # PEG must be positive for calculation
        if peg_ratio <= peg_thresholds['min_score_100']:
            s_peg = 100.0
        elif peg_ratio >= peg_thresholds['max_score_0']:
            s_peg = 0.0
        else:
            s_peg = 100 - ((peg_ratio - peg_thresholds['min_score_100']) /
                          (peg_thresholds['max_score_0'] - peg_thresholds['min_score_100'])) * 100

    # --- 2. Calculate Final Overall Score ---
    final_score = (s_pe * weights['pe'] +
                   s_ps * weights['ps'] +
                   s_peg * weights['peg'])

    return round(final_score, 2) # Round to 2 decimal places for cleaner output

# Default thresholds and weights for growth-oriented stocks
DEFAULT_PE_THRESHOLDS = {
    'min_score_100': 20,  # PE value for 100 score
    'max_score_0': 100    # PE value for 0 score
}

DEFAULT_PS_THRESHOLDS = {
    'min_score_100': 2,   # PS value for 100 score
    'max_score_0': 20     # PS value for 0 score
}

DEFAULT_PEG_THRESHOLDS = {
    'min_score_100': 0.8, # PEG value for 100 score
    'max_score_0': 5      # PEG value for 0 score
}

DEFAULT_WEIGHTS = {
    'pe': 0.30,
    'ps': 0.20,
    'peg': 0.50
}

# Ensure weights sum to 1.0
assert abs(sum(DEFAULT_WEIGHTS.values()) - 1.0) < 1e-9, "Weights must sum to 1.0" 
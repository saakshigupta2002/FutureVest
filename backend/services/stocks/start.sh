#!/bin/bash
set -e

echo "🚀 Starting FutureVest Stock Service..."

# Set working directory
cd /app

# 1. Quick check and initialize SP500 database (only when needed)
echo "📊 Checking SP500 database status..."
python -c "
import sys
sys.path.append('/app')
sys.path.append('/app/routes')
from routes.sp500_db import quick_init_if_needed
quick_init_if_needed()
"

# 2. Start Flask application
echo "🌐 Starting Flask Web Service..."
python app.py 
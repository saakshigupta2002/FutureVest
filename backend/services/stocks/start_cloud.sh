#!/bin/bash

echo "☁️  启动FutureVest Stock云端服务..."

# 1. 快速检查并初始化SP500数据库（仅在需要时）
echo "📊 检查SP500数据库状态..."
cd /app/routes
python -c "from sp500_db import quick_init_if_needed; quick_init_if_needed()"

# 2. 启动SP500后台更新服务
echo "🔄 启动SP500后台更新服务..."
python sp500_updater.py &
UPDATER_PID=$!
echo "✅ SP500更新服务已启动 (PID: $UPDATER_PID)"

# 3. 返回主目录启动Flask应用（前台运行）
echo "🌐 启动Flask Web服务..."
cd /app

# 设置信号处理，确保停止时也停止更新服务
trap "echo '⏹️ 停止服务...'; kill $UPDATER_PID 2>/dev/null; exit" SIGTERM SIGINT

python app.py

# 如果Flask退出，也停止更新服务
kill $UPDATER_PID 2>/dev/null 
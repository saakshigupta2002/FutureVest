#!/usr/bin/env python3

import time
import logging
import signal
import sys
import os

# Fix import path, support calling from threads
try:
    # When called as thread from app.py
    from routes.sp500_db import init_db, update_batch_stocks, check_db_exists_and_populated
except ImportError:
    # When running directly
    from sp500_db import init_db, update_batch_stocks, check_db_exists_and_populated

# 设置日志
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger('SP500Updater')

class SP500Updater:
    def __init__(self, enable_signals=True):
        self.running = True
        self.update_interval = 300  # 5 minutes = 300 seconds
        self.start_time = None  # Record start time
        self.update_count = 0   # Update count counter
        
        # Only register signal handlers in main thread
        if enable_signals:
            try:
                signal.signal(signal.SIGTERM, self.signal_handler)
                signal.signal(signal.SIGINT, self.signal_handler)
                logger.info("✅ Signal handlers registered")
            except (ValueError, OSError) as e:
                logger.warning(f"⚠️  Cannot register signal handlers (running in sub-thread): {e}")
                logger.info("📝 Running in thread mode without signal handling")
        else:
            logger.info("📝 Running in thread mode, skipping signal handler registration")
    
    def signal_handler(self, signum, frame):
        """Handle stop signals"""
        logger.info(f"📨 Received stop signal {signum}, preparing graceful shutdown...")
        self.running = False
    
    def wait_for_db_ready(self, max_wait=60):
        """Wait for database to be ready"""
        logger.info("⏳ Waiting for SP500 database to be ready...")
        
        wait_time = 0
        while wait_time < max_wait:
            if check_db_exists_and_populated():
                logger.info("✅ SP500 database is ready")
                return True
            
            logger.info(f"⏰ Database not ready yet, waiting... ({wait_time}/{max_wait}s)")
            time.sleep(5)
            wait_time += 5
        
        logger.warning("⚠️  Database wait timeout, but continuing update service")
        return False
    
    def run(self):
        """Main running loop"""
        logger.info("🚀 SP500 background update service started")
        logger.info(f"⏰ Update interval: {self.update_interval}s (5 minutes)")
        logger.info("📊 Update 250 stocks each time (half of total 503 stocks)")
        
        # 等待数据库准备
        self.wait_for_db_ready()
        
        # 确保数据库表已创建
        init_db()
        
        # 记录启动时间
        self.start_time = time.time()
        
        while self.running:
            try:
                self.update_count += 1
                current_batch = (self.update_count - 1) % 2  # 0 or 1, based on update count
                
                logger.info(f"🔄 Starting batch update #{self.update_count}...")
                logger.info(f"📊 Batch rotation: {current_batch + 1}/2 (based on update count: {self.update_count})")
                
                # Execute batch update with batch number
                update_batch_stocks(batch_size=250, batch_number=current_batch)
                
                if not self.running:
                    break
                
                # Wait for next update
                logger.info(f"⏰ Update completed, next update in {self.update_interval}s...")
                
                # Wait in segments, checking stop signal every second
                for i in range(self.update_interval):
                    if not self.running:
                        break
                    time.sleep(1)
                
            except Exception as e:
                logger.error(f"❌ Error occurred during update: {e}")
                logger.info("🔄 Retrying in 30 seconds...")
                
                # Brief wait before retry on error
                for i in range(30):
                    if not self.running:
                        break
                    time.sleep(1)
        
        logger.info("⏹️  SP500 background update service stopped")

def main():
    """Main function"""
    updater = SP500Updater()
    
    try:
        updater.run()
    except KeyboardInterrupt:
        logger.info("📨 Received interrupt signal, stopping service...")
    except Exception as e:
        logger.error(f"❌ Service runtime error: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main() 
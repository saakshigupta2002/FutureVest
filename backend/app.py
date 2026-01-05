from flask import Flask
from flask_cors import CORS
from backend.config import Config
from backend.models import db
from backend.services.auth.routes.auth import auth_bp
from backend.routes.stocks import stocks_bp
from backend.services.watchlist.routes.watchlist import watchlist_bp
from backend.routes.tooltips import tooltips_bp
from backend.routes.health import health_bp
from backend.services.stocks.routes.scan import scan_bp
from flask_wtf.csrf import CSRFProtect
from flask_talisman import Talisman

def create_app(testing=False, config_override=None):
    app = Flask(__name__)
    app.config.from_object(Config)
    
    # 应用测试配置覆盖
    if testing:
        app.config['TESTING'] = True
    
    if config_override:
        app.config.update(config_override)
    
    # 初始化 CSRF 保护（测试模式下跳过）
    if not testing and not app.config.get('WTF_CSRF_ENABLED', True) is False:
        csrf = CSRFProtect()
        csrf.init_app(app)
    
    # 配置 Talisman 安全头部（测试模式下跳过）
    if not testing:
        Talisman(app,
            force_https=False,  # 不强制https
            strict_transport_security=False,
            session_cookie_secure=False,
            content_security_policy={
                'default-src': "'self'",
                'script-src': "'self' 'unsafe-inline' 'unsafe-eval'",
                'style-src': "'self' 'unsafe-inline'",
            }
        )
    
    # 配置 CORS，必须指定前端地址
    CORS(app, supports_credentials=True, origins=["http://localhost:3000"])
    
    db.init_app(app)

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(stocks_bp, url_prefix='/api')
    app.register_blueprint(watchlist_bp, url_prefix='/api')
    app.register_blueprint(tooltips_bp, url_prefix='/api')
    app.register_blueprint(health_bp, url_prefix='/api')
    app.register_blueprint(health_bp, url_prefix='/', name='root_health')  # 用不同名称注册根路径
    app.register_blueprint(scan_bp, url_prefix='/api/stocks')

    return app

if __name__ == '__main__':
    app = create_app()
    app.run(debug=True, port=5000)

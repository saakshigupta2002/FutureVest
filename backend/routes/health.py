from flask import Blueprint, jsonify

health_bp = Blueprint('health', __name__)

@health_bp.route('/health', methods=['GET'])
def health_check():
    """健康检查接口"""
    return jsonify({
        'status': 'healthy',
        'message': 'FutureVest API is running'
    }), 200

@health_bp.route('/test', methods=['GET'])
def test_endpoint():
    """测试接口"""
    return jsonify({
        'message': 'Test endpoint working'
    }), 200

@health_bp.route('/protected', methods=['GET'])
def protected_endpoint():
    """受保护的测试接口"""
    return jsonify({
        'error': 'Unauthorized'
    }), 401

@health_bp.route('/data', methods=['POST'])
def data_endpoint():
    """数据接口"""
    return jsonify({
        'message': 'Data received'
    }), 201

@health_bp.route('/', methods=['GET'])
def root():
    """根路径"""
    return jsonify({
        'message': 'Welcome to FutureVest API',
        'version': '1.0'
    }), 200 
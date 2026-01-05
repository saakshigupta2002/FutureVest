from flask import Flask, jsonify
from routes.tooltips import tooltips_bp

app = Flask(__name__)
app.register_blueprint(tooltips_bp, url_prefix='/api/tooltips')

@app.route('/health')
def health_check():
    return jsonify({
        'status': 'healthy',
        'service': 'tooltips'
    })

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5003)

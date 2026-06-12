from flask import Flask, jsonify
from flask_cors import CORS
import os
from dotenv import load_dotenv
from database import Database

load_dotenv()

app = Flask(__name__)
# Enable CORS for frontend requests from any origin (e.g. localhost:3000)
CORS(app, resources={r"/api/*": {"origins": "*"}})

# Import Blueprints
from routes.auth_routes import auth_bp
from routes.chat_routes import chat_bp
from routes.health_routes import health_bp

# Register Blueprints
app.register_blueprint(auth_bp, url_prefix='/api/auth')
app.register_blueprint(chat_bp, url_prefix='/api/chat')
app.register_blueprint(health_bp, url_prefix='/api')

# Base health route (not handled by blueprints)
@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({
        'status': 'running',
        'version': '1.0.0',
        'message': 'HealthBot Pro API is fully operational'
    }), 200

if __name__ == '__main__':
    # Initialize DB tables on startup
    db = Database()
    port = int(os.getenv('PORT', 5000))
    app.run(debug=True, host='0.0.0.0', port=port)

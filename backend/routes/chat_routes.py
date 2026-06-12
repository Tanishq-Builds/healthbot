from flask import Blueprint, request, jsonify
from models.chatbot import HealthChatbot
from database import Database
from datetime import datetime

chat_bp = Blueprint('chat', __name__)
chatbot = HealthChatbot()
db = Database()

@chat_bp.route('', methods=['POST'])
@chat_bp.route('/message', methods=['POST'])
def chat():
    try:
        data = request.json
        user_id = data.get('user_id')
        message = data.get('message')
        
        if not user_id or not message:
            return jsonify({'error': 'Missing user_id or message'}), 400
            
        # Get user health context to give chatbot personalization
        user_health = db.get_user_health_context(user_id)
        
        # Generate response
        response = chatbot.generate_response(message, user_health)
        
        # Save conversation
        db.save_conversation(user_id, message, response)
        
        return jsonify({
            'success': True,
            'response': response,
            'timestamp': datetime.utcnow().isoformat()
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@chat_bp.route('/history/<int:user_id>', methods=['GET'])
def get_chat_history(user_id):
    try:
        history = db.get_conversation_history(user_id)
        return jsonify({
            'success': True,
            'data': history
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

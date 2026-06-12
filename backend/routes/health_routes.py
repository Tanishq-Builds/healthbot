from flask import Blueprint, request, jsonify
from models.chatbot import HealthChatbot
from database import Database

health_bp = Blueprint('health', __name__)
chatbot = HealthChatbot()
db = Database()

@health_bp.route('/health/dashboard/<int:user_id>', methods=['GET'])
def get_dashboard(user_id):
    try:
        dashboard = {
            'health_score': db.calculate_health_score(user_id),
            'recent_symptoms': db.get_recent_symptoms(user_id, days=30),
            'medications': db.get_all_medications(user_id),
            'trends': db.get_health_trends(user_id)
        }
        return jsonify({'success': True, 'data': dashboard}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@health_bp.route('/symptoms/track', methods=['POST'])
def track_symptoms():
    try:
        data = request.json
        user_id = data.get('user_id')
        symptoms = data.get('symptoms', [])
        severity = data.get('severity', 3)  # 1-5 scale
        
        if not user_id:
            return jsonify({'error': 'Missing user_id'}), 400
        if not symptoms:
            return jsonify({'error': 'Missing symptoms array'}), 400
            
        # Analyze symptoms
        analysis = chatbot.analyze_symptoms(symptoms, severity)
        
        # Store in database
        db.store_symptom_entry(user_id, symptoms, severity, analysis)
        
        return jsonify({
            'success': True,
            'analysis': analysis,
            'stored': True
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@health_bp.route('/medications', methods=['POST'])
def add_medication():
    try:
        data = request.json
        user_id = data.get('user_id')
        name = data.get('name')
        dosage = data.get('dosage')
        schedule = data.get('schedule')
        
        if not user_id or not name:
            return jsonify({'error': 'Missing user_id or medication name'}), 400
            
        med_id = db.add_medication(user_id, name, dosage, schedule)
        return jsonify({
            'success': True,
            'medication_id': med_id,
            'message': 'Medication added successfully'
        }), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@health_bp.route('/medications/<int:medication_id>', methods=['PUT'])
def toggle_medication(medication_id):
    try:
        data = request.json
        is_active = data.get('is_active')
        
        if is_active is None:
            return jsonify({'error': 'Missing is_active status'}), 400
            
        success = db.toggle_medication(medication_id, is_active)
        if not success:
            return jsonify({'error': 'Medication not found'}), 404
            
        return jsonify({
            'success': True,
            'message': 'Medication status updated successfully'
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@health_bp.route('/medications/user/<int:user_id>', methods=['GET'])
def get_user_medications(user_id):
    try:
        meds = db.get_all_medications(user_id)
        return jsonify({
            'success': True,
            'data': meds
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

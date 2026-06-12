from flask import Blueprint, request, jsonify
from database import Database, User
import jwt
from datetime import datetime, timedelta
import os

auth_bp = Blueprint('auth', __name__)
db = Database()

def generate_token(user_id):
    try:
        payload = {
            'exp': datetime.utcnow() + timedelta(days=7),
            'iat': datetime.utcnow(),
            'sub': user_id
        }
        return jwt.encode(
            payload,
            os.getenv('JWT_SECRET_KEY', 'super-secret-jwt-key-change-in-production'),
            algorithm='HS256'
        )
    except Exception as e:
        return str(e)

@auth_bp.route('/register', methods=['POST'])
def register():
    try:
        data = request.json
        username = data.get('username')
        email = data.get('email')
        password = data.get('password')
        age = data.get('age')
        health_conditions = data.get('health_conditions', '')

        if not username or not email or not password:
            return jsonify({'error': 'Missing required fields (username, email, password)'}), 400

        # Check if user already exists
        existing_user = db.session.query(db.session.query(User).filter(
            (User.username == username) | (User.email == email)
        ).exists()).scalar()
        
        if existing_user:
            return jsonify({'error': 'Username or email already exists'}), 400

        user_id = db.create_user(username, email, password, age, health_conditions)
        token = generate_token(user_id)

        return jsonify({
            'success': True,
            'user_id': user_id,
            'username': username,
            'token': token
        }), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@auth_bp.route('/login', methods=['POST'])
def login():
    try:
        data = request.json
        username = data.get('username')
        password = data.get('password')

        if not username or not password:
            return jsonify({'error': 'Missing username or password'}), 400

        user = db.authenticate_user(username, password)
        if not user:
            return jsonify({'error': 'Invalid username or password'}), 401

        token = generate_token(user.id)

        return jsonify({
            'success': True,
            'user_id': user.id,
            'username': user.username,
            'token': token,
            'age': user.age,
            'health_conditions': user.health_conditions
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@auth_bp.route('/profile/<int:user_id>', methods=['GET'])
def get_profile(user_id):
    try:
        user = db.get_user(user_id)
        if not user:
            return jsonify({'error': 'User not found'}), 404
            
        return jsonify({
            'success': True,
            'data': {
                'username': user.username,
                'email': user.email,
                'age': user.age,
                'health_conditions': user.health_conditions
            }
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@auth_bp.route('/profile/<int:user_id>', methods=['PUT'])
def update_profile(user_id):
    try:
        data = request.json
        age = data.get('age')
        health_conditions = data.get('health_conditions')

        if age is None:
            return jsonify({'error': 'Age is required'}), 400

        success = db.update_user_profile(user_id, age, health_conditions)
        if not success:
            return jsonify({'error': 'User not found'}), 404

        return jsonify({'success': True, 'message': 'Profile updated successfully'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

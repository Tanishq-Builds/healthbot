from sqlalchemy import create_engine, Column, String, Integer, DateTime, Float, Boolean, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime, timedelta
from werkzeug.security import generate_password_hash, check_password_hash
import json
import os

Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True)
    username = Column(String, unique=True, nullable=False)
    email = Column(String, unique=True, nullable=False)
    password_hash = Column(String, nullable=False)
    age = Column(Integer)
    health_conditions = Column(String)  # Comma-separated or text
    created_at = Column(DateTime, default=datetime.utcnow)

class SymptomEntry(Base):
    __tablename__ = "symptoms"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    symptoms = Column(String)  # JSON-encoded array
    severity = Column(Integer)  # 1-5 scale
    ai_analysis = Column(String)  # JSON or text response
    timestamp = Column(DateTime, default=datetime.utcnow)

class Conversation(Base):
    __tablename__ = "conversations"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    user_message = Column(String)
    ai_response = Column(String)
    timestamp = Column(DateTime, default=datetime.utcnow)

class Medication(Base):
    __tablename__ = "medications"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    medication_name = Column(String, nullable=False)
    dosage = Column(String)
    schedule = Column(String)  # e.g., "8:00 AM, 8:00 PM"
    is_active = Column(Boolean, default=True)
    start_date = Column(DateTime, default=datetime.utcnow)

# Database Connection
engine = create_engine(os.getenv('DATABASE_URL', 'sqlite:///health.db'), connect_args={"check_same_thread": False})
Base.metadata.create_all(bind=engine)
SessionLocal = sessionmaker(bind=engine)

class Database:
    def __init__(self):
        self.session = SessionLocal()
    
    # User Operations
    def create_user(self, username, email, password, age=None, health_conditions=None):
        hashed_password = generate_password_hash(password)
        user = User(
            username=username,
            email=email,
            password_hash=hashed_password,
            age=age,
            health_conditions=health_conditions
        )
        self.session.add(user)
        self.session.commit()
        return user.id
    
    def authenticate_user(self, username, password):
        user = self.session.query(User).filter(User.username == username).first()
        if user and check_password_hash(user.password_hash, password):
            return user
        return None
    
    def get_user(self, user_id):
        return self.session.query(User).filter(User.id == user_id).first()
    
    def update_user_profile(self, user_id, age, health_conditions):
        user = self.get_user(user_id)
        if user:
            user.age = age
            user.health_conditions = health_conditions
            self.session.commit()
            return True
        return False

    # Conversation Operations
    def save_conversation(self, user_id, user_msg, ai_response):
        conversation = Conversation(
            user_id=user_id,
            user_message=user_msg,
            ai_response=ai_response
        )
        self.session.add(conversation)
        self.session.commit()
        return conversation.id
        
    def get_conversation_history(self, user_id, limit=50):
        conversations = self.session.query(Conversation).filter(
            Conversation.user_id == user_id
        ).order_by(Conversation.timestamp.asc()).limit(limit).all()
        
        result = []
        for c in conversations:
            result.append({
                'sender': 'user',
                'text': c.user_message,
                'timestamp': c.timestamp.isoformat()
            })
            result.append({
                'sender': 'ai',
                'text': c.ai_response,
                'timestamp': c.timestamp.isoformat()
            })
        return result

    # Symptom Operations
    def store_symptom_entry(self, user_id, symptoms, severity, analysis):
        # symptoms can be list, convert to JSON string
        if isinstance(symptoms, list):
            symptoms_str = json.dumps(symptoms)
        else:
            symptoms_str = str(symptoms)
            
        entry = SymptomEntry(
            user_id=user_id,
            symptoms=symptoms_str,
            severity=severity,
            ai_analysis=analysis
        )
        self.session.add(entry)
        self.session.commit()
        return entry.id
    
    def get_recent_symptoms(self, user_id, days=30):
        cutoff_date = datetime.utcnow() - timedelta(days=days)
        entries = self.session.query(SymptomEntry).filter(
            SymptomEntry.user_id == user_id,
            SymptomEntry.timestamp >= cutoff_date
        ).order_by(SymptomEntry.timestamp.desc()).all()
        
        result = []
        for e in entries:
            try:
                sym_list = json.loads(e.symptoms)
            except Exception:
                sym_list = [e.symptoms]
            result.append({
                'id': e.id,
                'symptoms': sym_list,
                'severity': e.severity,
                'ai_analysis': e.ai_analysis,
                'timestamp': e.timestamp.isoformat()
            })
        return result

    # Medication Operations
    def add_medication(self, user_id, name, dosage, schedule):
        med = Medication(
            user_id=user_id,
            medication_name=name,
            dosage=dosage,
            schedule=schedule,
            is_active=True
        )
        self.session.add(med)
        self.session.commit()
        return med.id
        
    def toggle_medication(self, medication_id, is_active):
        med = self.session.query(Medication).filter(Medication.id == medication_id).first()
        if med:
            med.is_active = is_active
            self.session.commit()
            return True
        return False
        
    def get_active_medications(self, user_id):
        meds = self.session.query(Medication).filter(
            Medication.user_id == user_id,
            Medication.is_active == True
        ).all()
        result = []
        for m in meds:
            result.append({
                'id': m.id,
                'name': m.medication_name,
                'dosage': m.dosage,
                'schedule': m.schedule
            })
        return result

    def get_all_medications(self, user_id):
        meds = self.session.query(Medication).filter(
            Medication.user_id == user_id
        ).all()
        result = []
        for m in meds:
            result.append({
                'id': m.id,
                'name': m.medication_name,
                'dosage': m.dosage,
                'schedule': m.schedule,
                'is_active': m.is_active
            })
        return result

    # Health Scoring and Context
    def get_user_health_context(self, user_id):
        user = self.get_user(user_id)
        if not user:
            return {}
            
        meds = self.get_active_medications(user_id)
        meds_summary = [f"{m['name']} ({m['dosage']}) at {m['schedule']}" for m in meds]
        
        return {
            'age': user.age,
            'health_conditions': user.health_conditions,
            'active_medications': meds_summary
        }
        
    def calculate_health_score(self, user_id):
        """
        Calculate health score out of 100 based on:
        1. Severity of symptom logs over past 14 days (up to 40 points)
        2. Medication count/activity (up to 30 points)
        3. Frequency of logged symptoms (up to 30 points)
        """
        user = self.get_user(user_id)
        if not user:
            return 85 # Default fallback
            
        cutoff = datetime.utcnow() - timedelta(days=14)
        recent_logs = self.session.query(SymptomEntry).filter(
            SymptomEntry.user_id == user_id,
            SymptomEntry.timestamp >= cutoff
        ).all()
        
        # 1. Symptom Severity Penalty
        if recent_logs:
            avg_severity = sum(log.severity for log in recent_logs) / len(recent_logs)
            # avg severity 1 -> 40 points, avg severity 5 -> 0 points
            severity_score = max(0, 40 - (avg_severity - 1) * 10)
        else:
            severity_score = 40 # No symptoms reported is good!
            
        # 2. Symptom Frequency Penalty
        # Logging symptoms multiple times in 14 days reduces points
        frequency_score = max(0, 30 - len(recent_logs) * 3)
        
        # 3. Medication stability
        meds = self.session.query(Medication).filter(Medication.user_id == user_id).all()
        active_meds = [m for m in meds if m.is_active]
        if not meds:
            meds_score = 30 # No medications prescribed, assume stable
        else:
            # Ratio of active medications
            meds_score = int(30 * (len(active_meds) / len(meds)))
            
        total_score = int(severity_score + frequency_score + meds_score)
        return min(100, max(10, total_score))
        
    def get_health_trends(self, user_id, days=14):
        """
        Aggregate severity and frequency by day for the trend chart
        """
        cutoff = datetime.utcnow() - timedelta(days=days)
        entries = self.session.query(SymptomEntry).filter(
            SymptomEntry.user_id == user_id,
            SymptomEntry.timestamp >= cutoff
        ).order_by(SymptomEntry.timestamp.asc()).all()
        
        # Group by date string
        daily_data = {}
        # Prepopulate last 'days' days to make sure there are no holes
        for i in range(days):
            date_str = (datetime.utcnow() - timedelta(days=i)).strftime("%Y-%m-%d")
            daily_data[date_str] = {'severity': 0, 'count': 0}
            
        for e in entries:
            date_str = e.timestamp.strftime("%Y-%m-%d")
            if date_str in daily_data:
                daily_data[date_str]['severity'] += e.severity
                daily_data[date_str]['count'] += 1
                
        # Format as list of objects
        trends = []
        for date_str in sorted(daily_data.keys()):
            val = daily_data[date_str]
            avg_severity = round(val['severity'] / val['count'], 1) if val['count'] > 0 else 0
            trends.append({
                'date': date_str,
                'severity': avg_severity,
                'count': val['count']
            })
            
        return trends

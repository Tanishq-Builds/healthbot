from openai import OpenAI
import os

class HealthChatbot:
    def __init__(self):
        # Check for OpenRouter first, then fallback to OpenAI
        openrouter_key = os.getenv('OPENROUTER_API_KEY')
        openai_key = os.getenv('OPENAI_API_KEY')
        
        self.model = os.getenv('LLM_MODEL', '')
        
        if openrouter_key and openrouter_key != "your-openrouter-api-key-here" and not openrouter_key.startswith("your-"):
            self.client = OpenAI(
                base_url="https://openrouter.ai/api/v1",
                api_key=openrouter_key,
                default_headers={
                    "HTTP-Referer": "https://healthbot.local",
                    "X-Title": "HealthBot Pro"
                }
            )
            self.use_mock = False
            if not self.model:
                self.model = "google/gemini-2.5-flash" # High quality & low latency default on OpenRouter
            print(f"Chatbot initialized using OpenRouter with model: {self.model}")
            
        elif openai_key and openai_key != "your-openai-api-key-here" and not openai_key.startswith("your-"):
            self.client = OpenAI(api_key=openai_key)
            self.use_mock = False
            if not self.model:
                self.model = "gpt-3.5-turbo"
            print(f"Chatbot initialized using OpenAI with model: {self.model}")
            
        else:
            self.client = None
            self.use_mock = True
            print("Chatbot initialized in MOCK Mode (no API keys configured)")
        self.system_prompt = """You are a helpful health assistant AI. 
Provide health information and guidance based on user questions.
Always remind users to consult with a doctor for serious conditions.
Be empathetic and supportive in your responses."""
    
    def generate_response(self, user_message: str, health_context: dict = {}):
        """Generate AI response to health question"""
        
        context_text = ""
        if health_context:
            context_text = f"\nUser's health context: {health_context}"
            
        if self.use_mock:
            return self._generate_mock_response(user_message, health_context)
        
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": self.system_prompt},
                    {"role": "user", "content": user_message + context_text}
                ],
                temperature=0.7,
                max_tokens=500
            )
            return response.choices[0].message.content
        except Exception as e:
            # Fall back to mock on API error
            return f"I encountered an API error: {str(e)}. (Fallback response): {self._generate_mock_response(user_message, health_context)}"
            
    def analyze_symptoms(self, symptoms: list, severity: int = 3):
        """Analyze symptoms using the dedicated SymptomAnalyzer helper"""
        from models.symptom_analyzer import SymptomAnalyzer
        analyzer = SymptomAnalyzer(self)
        return analyzer.analyze(symptoms, severity)

    def _generate_mock_response(self, user_message: str, health_context: dict = {}):
        """Generates realistic rule-based responses if OpenAI is unavailable"""
        msg = user_message.lower()
        context_info = ""
        if health_context:
            context_info = f" Note: I see you are {health_context.get('age', 'an undisclosed age')} years old and have listed conditions: {health_context.get('health_conditions', 'none')}."

        prefix = "💬 [Mock AI Assistant]"
        suffix = "\n\n*Note: This is a simulated response since a valid OpenAI API Key is not configured in `.env`.*"

        if "chest pain" in msg or "shortness of breath" in msg or "difficulty breathing" in msg:
            return f"{prefix} 🚨 **CRITICAL: Potential Emergency Detected**\n\nChest pain, shortness of breath, or breathing difficulties can indicate serious medical emergencies like a heart attack or pulmonary embolism.\n\n**Action Plan:**\n1. Stop all physical activity immediately.\n2. Seek emergency medical services (e.g., call 911 or go to the nearest emergency room).\n3. Do not drive yourself to the hospital.\n\n*Disclaimer: Please consult a physician immediately.*{context_info}{suffix}"
        
        elif "headache" in msg or "migraine" in msg:
            return f"{prefix} 🤕 **Headache Information**\n\nHeadaches can stem from stress, dehydration, lack of sleep, eye strain, or sinus issues.\n\n**Self-Care Suggestions:**\n1. Rest in a dark, quiet room.\n2. Drink a large glass of water to hydrate.\n3. Apply a warm or cool compress to your forehead or neck.\n\n**When to see a doctor:**\nSeek immediate medical care if you experience a sudden, severe headache (often called a 'thunderclap' headache), a headache following a head injury, or if it is accompanied by fever, stiff neck, confusion, or difficulty speaking.{context_info}{suffix}"
            
        elif "fever" in msg or "cough" in msg or "sore throat" in msg or "flu" in msg or "cold" in msg:
            return f"{prefix} 🤒 **Cold and Flu Symptoms**\n\nFevers, coughs, and sore throats are common signs of viral respiratory infections (like the common cold, influenza, or COVID-19).\n\n**Self-Care Suggestions:**\n1. Prioritize bed rest to allow your immune system to fight the virus.\n2. Stay hydrated with water, warm tea, or broths.\n3. Gargle warm salt water for throat relief.\n4. Over-the-counter fever reducers (like paracetamol/acetaminophen) can help manage temperature and aches.\n\n**When to see a doctor:**\nConsult a professional if your fever exceeds 103°F (39.4°C), lasts more than 3 consecutive days, or if you experience chest pain, wheezing, or difficulty swallowing.{context_info}{suffix}"
            
        elif "stomach" in msg or "nausea" in msg or "diarrhea" in msg or "vomit" in msg:
            return f"{prefix} 🤢 **Gastrointestinal Symptoms**\n\nStomach ache, nausea, and vomiting are frequently caused by gastroenteritis ('stomach flu'), food sensitivity, or minor indigestion.\n\n**Self-Care Suggestions:**\n1. Rest your stomach by avoiding solid food for a few hours.\n2. Take tiny sips of water or electrolyte solutions to prevent dehydration.\n3. Reintroduce bland foods gradually using the BRAT diet (Bananas, Rice, Applesauce, Toast).\n\n**When to see a doctor:**\nContact a doctor if you experience severe abdominal pain (especially localized to the lower-right side), high fever, inability to keep fluids down for 24 hours, or blood in vomit or stool.{context_info}{suffix}"
            
        else:
            return f"{prefix} 👋 **Welcome to HealthBot Pro**\n\nI am here to help answer your health-related questions. Please feel free to ask about symptoms, wellness tips, or medications.\n\n**General Wellness Guidance:**\n- Ensure you get 7-9 hours of sleep nightly.\n- Stay hydrated and eat a balanced diet.\n- Incorporate moderate physical activity into your routine.\n\n*Important reminder: Always consult with a qualified healthcare professional before starting any new treatments or making health decisions.*{context_info}{suffix}"

import json

class SymptomAnalyzer:
    def __init__(self, chatbot):
        self.chatbot = chatbot
        
    def analyze(self, symptoms: list, severity: int = 3):
        """
        Analyze symptoms and return a JSON string containing possible causes, 
        triage level, recommendations, self-care steps, and questions for the doctor.
        """
        if self.chatbot.use_mock:
            return self._generate_mock_analysis(symptoms, severity)
            
        symptoms_text = ", ".join(symptoms)
        prompt = f"""Based on these symptoms: {symptoms_text} (Severity: {severity}/5)
Provide a structured analysis.
You MUST output your response in JSON format only. Do not add any conversational text before or after the JSON.
The JSON must have this exact structure:
{{
    "possible_causes": ["cause 1", "cause 2", ...],
    "triage": "Low" | "Medium" | "High",
    "doctor_visit_recommendation": "Recommendation text...",
    "self_care_steps": ["step 1", "step 2", ...],
    "doctor_questions": ["question 1", "question 2", ...]
}}
"""
        try:
            response = self.chatbot.client.chat.completions.create(
                model=self.chatbot.model,
                messages=[
                    {"role": "system", "content": "You are a professional medical symptom analyzer. You output ONLY structured JSON."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.3,
                max_tokens=600
            )
            content = response.choices[0].message.content.strip()
            # Clean up potential markdown formatting (like ```json ... ```)
            if content.startswith("```json"):
                content = content[7:]
            if content.endswith("```"):
                content = content[:-3]
            content = content.strip()
            
            # Verify it parses as JSON
            json.loads(content)
            return content
        except Exception as e:
            return self._generate_mock_analysis(symptoms, severity, error=str(e))
            
    def _generate_mock_analysis(self, symptoms: list, severity: int, error: str = None):
        """Generates realistic mock structured symptom analyses for local development"""
        symptoms_lower = [s.lower() for s in symptoms]
        
        possible_causes = []
        triage = "Low"
        doctor_visit_recommendation = ""
        self_care_steps = []
        doctor_questions = []
        
        # Analyze each symptom
        is_emergency = False
        for s in symptoms_lower:
            if "chest pain" in s or "breathing" in s or "shortness of breath" in s:
                is_emergency = True
                possible_causes.extend(["Cardiovascular event", "Angina", "Pulmonary embolism", "Severe asthma"])
                self_care_steps.extend(["Sit down and rest", "Take prescribed emergency medications if available", "Do not engage in physical exertion"])
                doctor_questions.extend(["What tests are needed to check my heart?", "Could this be related to my lungs?"])
            elif "headache" in s or "migraine" in s:
                possible_causes.extend(["Tension headache", "Dehydration", "Migraine flare-up", "Sleep deprivation"])
                self_care_steps.extend(["Rest in a dark, quiet room", "Rehydrate with water or electrolytes", "Apply a cool cloth to your head"])
                doctor_questions.extend(["Could my headaches be migraines?", "Are there specific triggers I should track?"])
            elif "fever" in s or "chills" in s:
                possible_causes.extend(["Viral infection", "Influenza", "COVID-19", "Bacterial infection"])
                self_care_steps.extend(["Monitor your temperature", "Stay hydrated with fluids", "Use over-the-counter fever reducers if appropriate"])
                doctor_questions.extend(["Should I take a COVID-19 or flu test?", "When should I follow up if the fever stays high?"])
            elif "cough" in s or "sore throat" in s:
                possible_causes.extend(["Common cold", "Pharyngitis", "Allergies", "Post-nasal drip"])
                self_care_steps.extend(["Gargle warm salt water", "Sip tea with honey", "Use a humidifier or inhale steam"])
                doctor_questions.extend(["How can I tell if this is bacterial or viral?", "What OTC remedies do you recommend?"])
            elif "nausea" in s or "stomach" in s or "vomiting" in s:
                possible_causes.extend(["Gastroenteritis", "Food sensitivity", "Acid reflux", "Indigestion"])
                self_care_steps.extend(["Sip clear liquids slowly", "Follow the BRAT diet (bananas, rice, applesauce, toast)", "Avoid dairy and fatty foods"])
                doctor_questions.extend(["Could this be a food allergy or intolerance?", "Are there anti-nausea medications I should take?"])
            elif "fatigue" in s or "tiredness" in s:
                possible_causes.extend(["Physical exhaustion", "Iron-deficiency anemia", "Thyroid imbalance", "Viral fatigue"])
                self_care_steps.extend(["Prioritize 8 hours of sleep", "Incorporate light walks in daylight", "Check your diet for iron and vitamin levels"])
                doctor_questions.extend(["Should we run routine blood work?", "Could this fatigue be related to stress?"])

        # Deduplicate
        possible_causes = list(set(possible_causes))
        self_care_steps = list(set(self_care_steps))
        doctor_questions = list(set(doctor_questions))
        
        # Default fallbacks if empty
        if not possible_causes:
            possible_causes = ["General fatigue or stress", "Mild physical strain", "Seasonal adjustments"]
        if not self_care_steps:
            self_care_steps = ["Ensure adequate sleep", "Stay hydrated", "Avoid heavy activity"]
        if not doctor_questions:
            doctor_questions = ["What could be causing these general symptoms?", "Should I track these symptoms daily?"]
            
        # Determine triage based on severity and symptoms
        if is_emergency:
            triage = "High"
            doctor_visit_recommendation = "🚨 Seek IMMEDIATE medical care. Call 911 or go to the nearest emergency room."
        elif severity >= 4:
            triage = "Medium"
            doctor_visit_recommendation = "📅 Schedule an appointment with your primary care provider in the next 24-48 hours. If symptoms worsen, seek urgent care."
        else:
            triage = "Low"
            doctor_visit_recommendation = "📝 Monitor your symptoms. If they persist for more than 5-7 days or worsen, consult your doctor."

        analysis = {
            "possible_causes": possible_causes[:4],
            "triage": triage,
            "doctor_visit_recommendation": doctor_visit_recommendation,
            "self_care_steps": self_care_steps[:4],
            "doctor_questions": doctor_questions[:4]
        }
        
        if error:
            analysis["debug_error"] = f"API Error: {error}"

        return json.dumps(analysis)

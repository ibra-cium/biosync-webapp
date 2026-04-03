import os
import google.generativeai as genai
import json

def get_gemini_key():
    return os.getenv("GEMINI_API_KEY", "AIzaSyDhjDQHgtGIVIy7zsetysSMCHySO42q6wI")

def generate_health_summary(logs_text: str) -> dict:
    api_key = get_gemini_key()
    if not api_key:
        return {
            "summary": "AI Analyst is offline. No GEMINI_API_KEY provided.",
            "personalized_feedback": "Please set your Gemini API key in the environment to activate me."
        }
        
    try:
        genai.configure(api_key=api_key)
        model = genai.GenerativeModel('gemini-2.5-flash')
        
        prompt = f"""
        You are an expert, slightly sarcastic Gen-Z AI Health Consultant (Deadpool vibes). 
        Analyze my recent health logs and provide:
        1. A brief summary of my activity.
        2. Personalized, motivational feedback.
        
        Health Logs:
        {logs_text}
        
        Respond ONLY in the following JSON format without any markdown wrappers:
        {{
            "summary": "Your summary here",
            "personalized_feedback": "Your witty feedback here"
        }}
        """
        response = model.generate_content(prompt)
        text = response.text.replace('```json', '').replace('```', '').strip()
        data = json.loads(text)
        return data
    except Exception as e:
        return {
            "summary": "AI Analysis Failed.",
            "personalized_feedback": f"Error communicating with AI: {str(e)}"
        }

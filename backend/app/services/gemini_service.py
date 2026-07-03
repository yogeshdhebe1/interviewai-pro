import google.generativeai as genai
from app.config import settings
from app.utils.exceptions import GeminiAPIError
from app.utils.helpers import clean_json_response

genai.configure(api_key=settings.gemini_api_key)

def get_model():
    return genai.GenerativeModel("gemini-2.5-flash-lite")

def call_gemini(prompt: str) -> str:
    """Call Gemini and return the raw text response."""
    try:
        model = get_model()
        response = model.generate_content(prompt)
        return response.text
    except Exception as e:
        raise GeminiAPIError(f"Gemini call failed: {e}")


def call_gemini_json(prompt: str) -> dict:
    """Call Gemini and parse the response as JSON."""
    raw = call_gemini(prompt)
    try:
        return clean_json_response(raw)
    except Exception as e:
        raise GeminiAPIError(f"Failed to parse Gemini JSON response: {e}")

from app.services.gemini_service import call_gemini_json


async def evaluate_answer(question: dict, answer_text: str, resume_skills: list) -> dict:
    """Evaluate a candidate's transcribed answer using Gemini."""
    prompt = f"""
You are an expert interview evaluator. Evaluate the candidate's spoken answer (transcribed from voice).

Question ({question['type']}, difficulty: {question['difficulty']}): "{question['question_text']}"
Candidate's Answer (transcribed): "{answer_text}"
Candidate's Skill Background: {resume_skills}

Evaluate on three dimensions, score 0-10 each:
1. correctness - technical accuracy / relevance of the answer
2. communication - clarity, structure, articulation
3. confidence - tone, decisiveness, lack of hesitation markers (e.g. "um", "I think maybe", filler words)

Also give 1-2 sentence feedback.

Return ONLY valid JSON (no markdown):
{{
  "correctness": number,
  "communication": number,
  "confidence": number,
  "feedback": "string"
}}
"""
    return call_gemini_json(prompt)

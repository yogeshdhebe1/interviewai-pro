from app.services.gemini_service import call_gemini_json


async def generate_questions(resume_data: dict, num_technical: int = 4, num_hr: int = 2) -> list:
    """Generate interview questions based on the candidate's resume."""
    skills = ", ".join(resume_data.get("skills", []))
    projects = resume_data.get("projects", [])
    project_titles = ", ".join([p.get("title", "") for p in projects])

    prompt = f"""
You are an expert technical interviewer. Based on this candidate profile:

Skills: {skills}
Projects: {project_titles}
Experience: {resume_data.get('experience')}

Generate {num_technical} TECHNICAL questions (related to the candidate's skills/projects,
mix of easy/medium/hard difficulty) and {num_hr} HR/behavioral questions.

Return ONLY valid JSON array (no markdown):
[
  {{
    "question_text": "string",
    "type": "technical" | "hr",
    "difficulty": "easy" | "medium" | "hard",
    "skill_tag": "string"
  }}
]
"""
    questions = call_gemini_json(prompt)

    for i, q in enumerate(questions):
        q["question_id"] = f"q_{i + 1}"
        q["answer_text"] = ""
        q["audio_url"] = ""
        q["evaluation"] = None

    return questions

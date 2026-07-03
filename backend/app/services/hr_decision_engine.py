from app.services.gemini_service import call_gemini_json


async def generate_final_report(session: dict, resume_data: dict) -> dict:
    """Compute scores and generate the final HR report using Gemini."""
    evaluations = [q["evaluation"] for q in session["questions"] if q.get("evaluation")]

    if not evaluations:
        raise ValueError("No evaluations available to generate report")

    avg_correctness = sum(e["correctness"] for e in evaluations) / len(evaluations)
    avg_communication = sum(e["communication"] for e in evaluations) / len(evaluations)
    avg_confidence = sum(e["confidence"] for e in evaluations) / len(evaluations)
    overall = round((avg_correctness + avg_communication + avg_confidence) / 3, 2)

    qa_summary = "\n".join([
        f"- Q: {q['question_text']}\n  A: {q.get('answer_text', '')}\n  Scores: {q['evaluation']}"
        for q in session["questions"] if q.get("evaluation")
    ])

    prompt = f"""
You are a senior HR recruiter reviewing a candidate's mock interview performance.

Candidate skills: {resume_data.get('skills')}

Performance summary:
{qa_summary}

Average Scores -> Technical: {avg_correctness}, Communication: {avg_communication}, Confidence: {avg_confidence}, Overall: {overall}

Provide:
1. 3 strengths
2. 3 weaknesses
3. 3 actionable improvement suggestions
4. Final hiring verdict: "Selected" (overall >= 7.5), "Maybe" (5-7.4), "Rejected" (<5) - but use judgment based on full context
5. 2-3 sentence reasoning for the verdict

Return ONLY valid JSON (no markdown):
{{
  "strengths": ["string"],
  "weaknesses": ["string"],
  "suggestions": ["string"],
  "verdict": "Selected" | "Maybe" | "Rejected",
  "reasoning": "string"
}}
"""
    ai_report = call_gemini_json(prompt)

    return {
        "technical_score": round(avg_correctness, 2),
        "communication_score": round(avg_communication, 2),
        "confidence_score": round(avg_confidence, 2),
        "overall_score": overall,
        "strengths": ai_report["strengths"],
        "weaknesses": ai_report["weaknesses"],
        "suggestions": ai_report["suggestions"],
        "hr_decision": {
            "verdict": ai_report["verdict"],
            "reasoning": ai_report["reasoning"]
        }
    }

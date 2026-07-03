from fastapi import APIRouter, HTTPException, UploadFile, File
from bson import ObjectId
from bson.errors import InvalidId

from app.database import sessions_collection, resumes_collection
from app.services.whisper_service import transcribe_audio
from app.services.evaluator import evaluate_answer

router = APIRouter(prefix="/api/evaluation", tags=["Evaluation"])


@router.post("/answer/{session_id}/{question_id}", summary="Submit a voice answer for evaluation")
async def submit_answer(session_id: str, question_id: str, audio: UploadFile = File(...)):
    try:
        oid = ObjectId(session_id)
    except InvalidId:
        raise HTTPException(status_code=400, detail="Invalid session ID")

    session = await sessions_collection.find_one({"_id": oid})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    question = next((q for q in session["questions"] if q["question_id"] == question_id), None)
    if not question:
        raise HTTPException(status_code=404, detail="Question not found")

    audio_bytes = await audio.read()
    transcript = await transcribe_audio(audio_bytes, audio.filename)

    resume = await resumes_collection.find_one({"_id": ObjectId(session["resume_id"])})
    evaluation = await evaluate_answer(question, transcript, resume.get("skills", []))

    await sessions_collection.update_one(
        {"_id": oid, "questions.question_id": question_id},
        {"$set": {
            "questions.$.answer_text": transcript,
            "questions.$.evaluation": evaluation,
        }}
    )

    return {"transcript": transcript, "evaluation": evaluation}

from fastapi import APIRouter, HTTPException
from bson import ObjectId
from bson.errors import InvalidId
from datetime import datetime

from app.database import resumes_collection, sessions_collection
from app.services.question_generator import generate_questions

router = APIRouter(prefix="/api/interview", tags=["Interview"])


@router.post("/start/{resume_id}", summary="Start a new interview session for a resume")
async def start_interview(resume_id: str):
    try:
        oid = ObjectId(resume_id)
    except InvalidId:
        raise HTTPException(status_code=400, detail="Invalid resume ID")

    resume = await resumes_collection.find_one({"_id": oid})
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")

    questions = await generate_questions(resume)

    session_doc = {
        "resume_id": resume_id,
        "status": "in_progress",
        "created_at": datetime.utcnow(),
        "questions": questions,
    }

    result = await sessions_collection.insert_one(session_doc)

    return {"session_id": str(result.inserted_id), "questions": questions}


@router.get("/session/{session_id}", summary="Get interview session details")
async def get_session(session_id: str):
    try:
        oid = ObjectId(session_id)
    except InvalidId:
        raise HTTPException(status_code=400, detail="Invalid session ID")

    session = await sessions_collection.find_one({"_id": oid})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    session["_id"] = str(session["_id"])
    return session


@router.post("/complete/{session_id}", summary="Mark an interview session as completed")
async def complete_interview(session_id: str):
    try:
        oid = ObjectId(session_id)
    except InvalidId:
        raise HTTPException(status_code=400, detail="Invalid session ID")

    result = await sessions_collection.update_one(
        {"_id": oid}, {"$set": {"status": "completed"}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Session not found")

    return {"message": "Interview marked as completed"}

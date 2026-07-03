from fastapi import APIRouter, HTTPException
from bson import ObjectId
from bson.errors import InvalidId
from datetime import datetime

from app.database import sessions_collection, resumes_collection, reports_collection
from app.services.hr_decision_engine import generate_final_report

router = APIRouter(prefix="/api/report", tags=["Report"])


@router.post("/generate/{session_id}", summary="Generate the final interview report")
async def generate_report(session_id: str):
    try:
        oid = ObjectId(session_id)
    except InvalidId:
        raise HTTPException(status_code=400, detail="Invalid session ID")

    session = await sessions_collection.find_one({"_id": oid})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    resume = await resumes_collection.find_one({"_id": ObjectId(session["resume_id"])})

    try:
        report = await generate_final_report(session, resume)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    report["session_id"] = session_id
    report["generated_at"] = datetime.utcnow()

    # Replace any existing report for this session
    await reports_collection.delete_many({"session_id": session_id})
    result = await reports_collection.insert_one(report)
    report["_id"] = str(result.inserted_id)

    await sessions_collection.update_one({"_id": oid}, {"$set": {"status": "completed"}})

    return report


@router.get("/{session_id}", summary="Get the final report for a session")
async def get_report(session_id: str):
    report = await reports_collection.find_one({"session_id": session_id})
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")

    report["_id"] = str(report["_id"])
    return report

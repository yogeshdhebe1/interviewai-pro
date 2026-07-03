from fastapi import APIRouter, UploadFile, File, HTTPException
from datetime import datetime
from bson import ObjectId
from bson.errors import InvalidId

from app.database import resumes_collection
from app.services.resume_parser import extract_text_from_pdf, parse_resume_with_gemini

router = APIRouter(prefix="/api/resume", tags=["Resume"])


@router.post("/upload", summary="Upload and parse a resume PDF")
async def upload_resume(file: UploadFile = File(...)):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")

    file_bytes = await file.read()
    raw_text = extract_text_from_pdf(file_bytes)
    structured = await parse_resume_with_gemini(raw_text)

    doc = {
        "filename": file.filename,
        "raw_text": raw_text,
        "skills": structured.get("skills", []),
        "education": structured.get("education", []),
        "experience": structured.get("experience", []),
        "projects": structured.get("projects", []),
        "parsed_at": datetime.utcnow(),
    }

    result = await resumes_collection.insert_one(doc)
    doc["_id"] = str(result.inserted_id)

    return {"message": "Resume parsed successfully", "resume": doc}


@router.get("/{resume_id}", summary="Get parsed resume data by ID")
async def get_resume(resume_id: str):
    try:
        oid = ObjectId(resume_id)
    except InvalidId:
        raise HTTPException(status_code=400, detail="Invalid resume ID")

    doc = await resumes_collection.find_one({"_id": oid})
    if not doc:
        raise HTTPException(status_code=404, detail="Resume not found")

    doc["_id"] = str(doc["_id"])
    return doc

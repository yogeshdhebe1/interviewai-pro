from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routes import resume_routes, interview_routes, evaluation_routes, report_routes

app = FastAPI(
    title="InterviewAI Pro API",
    description="AI-powered mock interview platform with resume parsing, voice answers, and AI evaluation.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins.split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(resume_routes.router)
app.include_router(interview_routes.router)
app.include_router(evaluation_routes.router)
app.include_router(report_routes.router)


@app.get("/", tags=["Health"])
async def root():
    return {"message": "InterviewAI Pro API is running", "docs": "/docs"}

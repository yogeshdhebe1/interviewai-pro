# InterviewAI Pro 🎯

An AI-powered mock interview simulator. Students upload their resume, take a
voice-based mock interview generated from their own skills/projects, and
receive a detailed AI-evaluated performance report plus a simulated HR
hiring decision.

## Tech Stack

- **Frontend:** React + Vite + Tailwind CSS
- **Backend:** Python + FastAPI
- **Database:** MongoDB
- **AI:** Google Gemini API
- **Speech-to-Text:** OpenAI Whisper
- **Resume Parsing:** pdfplumber + Gemini

## Architecture

```
React UI ──▶ FastAPI Backend ──▶ MongoDB
                 │
                 ├─▶ pdfplumber (resume parsing)
                 ├─▶ Whisper (speech-to-text)
                 └─▶ Gemini API (questions, evaluation, HR decision)
```

## Project Structure

```
interviewai-pro/
├── backend/
│   ├── app/
│   │   ├── main.py            # FastAPI app entrypoint
│   │   ├── config.py          # Settings (env vars)
│   │   ├── database.py        # MongoDB connection
│   │   ├── models/             # Pydantic data models
│   │   ├── routes/             # API endpoints
│   │   ├── services/           # Business logic (Gemini, Whisper, parsing)
│   │   ├── schemas/             # Request/response schemas
│   │   └── utils/                # Helpers & custom exceptions
│   ├── requirements.txt
│   ├── .env.example
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   ├── pages/                # Page-level components
│   │   ├── context/              # React context (interview state)
│   │   ├── services/             # API client
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
├── docker-compose.yml
└── README.md
```

## MongoDB Collections

- **resumes** – parsed resume data (skills, education, experience, projects)
- **interview_sessions** – generated questions, answers, and per-question evaluations
- **reports** – final scores, strengths/weaknesses, suggestions, HR decision

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/resume/upload` | Upload & parse a PDF resume |
| GET | `/api/resume/{resume_id}` | Get parsed resume data |
| POST | `/api/interview/start/{resume_id}` | Start a new interview session |
| GET | `/api/interview/session/{session_id}` | Get session details |
| POST | `/api/interview/complete/{session_id}` | Mark session as completed |
| POST | `/api/evaluation/answer/{session_id}/{question_id}` | Submit a voice answer for transcription & evaluation |
| POST | `/api/report/generate/{session_id}` | Generate the final report |
| GET | `/api/report/{session_id}` | Get the final report |

Full interactive API docs are available at `http://localhost:8000/docs`
once the backend is running.

## Installation & Setup

### 1. Backend

```bash
cd backend
python -m venv venv

# Activate the virtual environment
source venv/bin/activate        # Mac/Linux
venv\Scripts\activate           # Windows

pip install -r requirements.txt
```

**Install ffmpeg (required by Whisper):**

- Ubuntu/Debian: `sudo apt install ffmpeg`
- macOS: `brew install ffmpeg`
- Windows: `choco install ffmpeg` (or download from ffmpeg.org and add to PATH)

**Configure environment variables:**

```bash
cp .env.example .env
```

Edit `.env`:

```
MONGO_URI=mongodb://localhost:27017
DB_NAME=interviewai_pro
GEMINI_API_KEY=your_gemini_api_key_here
WHISPER_MODEL=base
CORS_ORIGINS=http://localhost:5173
```

**Run the backend:**

```bash
uvicorn app.main:app --reload --port 8000
```

API docs: http://localhost:8000/docs

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

App: http://localhost:5173

### 3. MongoDB

**Option A — Local MongoDB:**

```bash
mongod --dbpath ./data
```

**Option B — MongoDB Atlas (recommended for hackathons):**

Create a free cluster at https://www.mongodb.com/atlas and paste the
connection string into `MONGO_URI` in `backend/.env`.

## Getting a Gemini API Key

1. Go to https://aistudio.google.com/app/apikey
2. Create an API key
3. Paste it into `backend/.env` as `GEMINI_API_KEY`

## Deployment Guide

| Component | Recommended Platform |
|---|---|
| Frontend | Vercel / Netlify — set `VITE_API_BASE_URL` to your backend URL |
| Backend | Render / Railway / Fly.io (Docker, since Whisper needs ffmpeg) |
| Database | MongoDB Atlas (free tier) |
| Gemini API | Google AI Studio key stored as backend env var |

### Run with Docker Compose

```bash
docker-compose up --build
```

This starts the backend (port 8000) and MongoDB (port 27017). Run the
frontend separately with `npm run dev` (or build and deploy it to
Vercel/Netlify, pointing `VITE_API_BASE_URL` at your deployed backend).

**Production notes:**

- Consider `faster-whisper` instead of `openai-whisper` for lower memory/CPU
  usage on free-tier hosts.
- Add rate limiting (e.g. `slowapi`) around Gemini-calling endpoints.
- Store audio files in cloud storage (S3/Cloudinary) if you need to persist
  recordings beyond the session.

## Feature Overview

1. **Resume Upload & Parsing** — Upload a PDF resume; Gemini extracts skills,
   education, experience, and projects, stored in MongoDB.
2. **AI Question Generator** — Generates technical and HR questions of
   varying difficulty, tailored to the candidate's skills and projects.
3. **AI Interview Session** — One question at a time; record your voice
   answer in-browser.
4. **Speech-to-Text** — Whisper transcribes your spoken answer.
5. **Answer Evaluation** — Gemini scores correctness, communication, and
   confidence (0–10) with feedback for each answer.
6. **Final Report** — Aggregated technical, communication, confidence, and
   overall scores, plus strengths, weaknesses, and improvement suggestions.
7. **HR Decision Engine** — Simulated recruiter verdict: Selected / Maybe /
   Rejected, with reasoning.

## Suggested Differentiator Features (for hackathon demos)

1. **Adaptive Difficulty Engine** — Adjust the next question's difficulty
   based on the candidate's running average score.
2. **Confidence & Filler-Word Analyzer** — Detect hesitation patterns in
   transcripts and visualize a "Confidence Timeline."
3. **AI Recruiter Persona Switcher** — Let users pick an interviewer
   personality (Friendly Mentor, Strict Tech Lead, Startup Founder) that
   changes question tone and feedback style.

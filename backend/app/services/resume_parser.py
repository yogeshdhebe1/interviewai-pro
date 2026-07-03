import io
import pdfplumber
from app.services.gemini_service import call_gemini_json
from app.utils.exceptions import ResumeParsingError


def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extract raw text from a PDF resume using pdfplumber."""
    text = ""
    try:
        with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
    except Exception as e:
        raise ResumeParsingError(f"PDF read error: {e}")

    if not text.strip():
        raise ResumeParsingError("No extractable text found in PDF")

    return text


async def parse_resume_with_gemini(raw_text: str) -> dict:
    """Use Gemini to structure resume data into JSON."""
    prompt = f"""
You are a resume parser. Extract structured information from the resume text below.
Return ONLY valid JSON with this exact schema (no markdown, no explanation):

{{
  "skills": ["string"],
  "education": [{{"degree": "string", "institution": "string", "year": "string"}}],
  "experience": [{{"role": "string", "company": "string", "duration": "string", "description": "string"}}],
  "projects": [{{"title": "string", "description": "string", "tech_stack": ["string"]}}]
}}

Resume Text:
\"\"\"{raw_text[:8000]}\"\"\"
"""
    try:
        return call_gemini_json(prompt)
    except Exception as e:
        raise ResumeParsingError(f"Gemini parsing failed: {e}")

import re
import json


def clean_json_response(text: str) -> dict:
    """Strip markdown code fences from an LLM response and parse JSON."""
    cleaned = re.sub(r"^```json\s*|^```\s*|\s*```$", "", text.strip(), flags=re.MULTILINE).strip()
    return json.loads(cleaned)

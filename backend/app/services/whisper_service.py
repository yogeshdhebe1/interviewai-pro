import os
import tempfile
import time
from faster_whisper import WhisperModel
from app.config import settings

_model = None


def get_whisper_model():
    global _model
    if _model is None:
        print("[whisper] Loading model...", flush=True)
        t0 = time.time()
        _model = WhisperModel(settings.whisper_model, device="cpu", compute_type="int8")
        print(f"[whisper] Model loaded in {time.time() - t0:.2f}s", flush=True)
    return _model


async def transcribe_audio(file_bytes: bytes, filename: str = "audio.webm") -> str:
    print(f"[whisper] Received audio: {len(file_bytes)} bytes, filename={filename}", flush=True)
    model = get_whisper_model()
    suffix = os.path.splitext(filename)[1] or ".webm"

    with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp:
        tmp.write(file_bytes)
        tmp_path = tmp.name

    print(f"[whisper] Saved to {tmp_path}, starting transcribe...", flush=True)
    t0 = time.time()
    try:
        segments, info = model.transcribe(tmp_path)
        print(f"[whisper] transcribe() call returned in {time.time() - t0:.2f}s, language={info.language}", flush=True)
        t1 = time.time()
        text = " ".join(segment.text for segment in segments).strip()
        print(f"[whisper] Segment iteration took {time.time() - t1:.2f}s, text='{text}'", flush=True)
        return text
    except Exception as e:
        print(f"[whisper] ERROR: {e}", flush=True)
        raise
    finally:
        os.remove(tmp_path)
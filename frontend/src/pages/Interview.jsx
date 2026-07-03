import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useInterview } from "../context/InterviewContext";
import { submitAnswer, generateReport } from "../services/api";

const DIFFICULTY_CONFIG = {
  easy: { color: "text-green-400", bg: "bg-green-500/10", border: "border-green-500/30", label: "Easy" },
  medium: { color: "text-yellow-400", bg: "bg-yellow-500/10", border: "border-yellow-500/30", label: "Medium" },
  hard: { color: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/30", label: "Hard" },
};

export default function Interview() {
  const { sessionId, questions } = useInterview();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [recording, setRecording] = useState(false);
  const [lastFeedback, setLastFeedback] = useState(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorder = useRef(null);
  const chunks = useRef([]);
  const timerRef = useRef(null);
  const navigate = useNavigate();

  const currentQuestion = questions[currentIndex];
  const progress = ((currentIndex) / questions.length) * 100;
  const diff = currentQuestion ? DIFFICULTY_CONFIG[currentQuestion.difficulty] : DIFFICULTY_CONFIG.easy;

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder.current = new MediaRecorder(stream);
      chunks.current = [];
      mediaRecorder.current.ondataavailable = (e) => chunks.current.push(e.data);
      mediaRecorder.current.onstop = async () => {
        const blob = new Blob(chunks.current, { type: "audio/webm" });
        stream.getTracks().forEach((t) => t.stop());
        await handleSubmit(blob);
      };
      mediaRecorder.current.start();
      setRecording(true);
      setRecordingTime(0);
      timerRef.current = setInterval(() => setRecordingTime((t) => t + 1), 1000);
    } catch {
      alert("Microphone access required. Please allow microphone and try again.");
    }
  };

  const stopRecording = () => {
    clearInterval(timerRef.current);
    mediaRecorder.current?.stop();
    setRecording(false);
  };

  const handleSubmit = async (blob) => {
    setSubmitting(true);
    setLastFeedback(null);
    try {
      const res = await submitAnswer(sessionId, currentQuestion.question_id, blob);
      setLastFeedback(res.data);
    } catch {
      alert("Error evaluating answer. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleNext = async () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setLastFeedback(null);
    } else {
      try { await generateReport(sessionId); } finally { navigate("/report"); }
    }
  };

  const formatTime = (s) => `${Math.floor(s / 60).toString().padStart(2, "0")}:${(s % 60).toString().padStart(2, "0")}`;

  if (!sessionId || !currentQuestion) return (
    <div className="min-h-screen bg-[#030712] flex items-center justify-center text-slate-400">
      No active session. <a href="/" className="text-purple-400 ml-2 hover:underline">Start over</a>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#030712] px-4 py-8 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[400px] h-[400px] rounded-full bg-purple-600/10 blur-[100px]" />
      <div className="absolute bottom-0 left-0 w-[300px] h-[300px] rounded-full bg-cyan-500/10 blur-[80px]" />

      <div className="relative z-10 max-w-3xl mx-auto">
        {/* Top progress bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-300 text-sm font-bold">
                {currentIndex + 1}
              </div>
              <span className="text-slate-400 text-sm">of {questions.length} questions</span>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${diff.bg} ${diff.border} ${diff.color} border`}>
              {diff.label} · {currentQuestion.type.toUpperCase()}
            </span>
          </div>
          <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-500 to-cyan-500 rounded-full transition-all duration-700"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Question card */}
        <div className="relative rounded-2xl border border-slate-700/50 bg-slate-900/60 backdrop-blur-sm p-8 mb-6 overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 rounded-full bg-purple-500/5 blur-2xl" />
          {currentQuestion.skill_tag && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-400 text-xs mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              {currentQuestion.skill_tag}
            </div>
          )}
          <p className="text-white text-xl md:text-2xl font-semibold leading-relaxed">
            {currentQuestion.question_text}
          </p>
        </div>

        {/* Voice recorder */}
        {!lastFeedback && !submitting && (
          <div className="rounded-2xl border border-slate-700/50 bg-slate-900/60 backdrop-blur-sm p-6 mb-6">
            <div className="flex flex-col items-center gap-4">
              {recording && (
                <div className="flex items-center gap-3 mb-2">
                  <div className="flex gap-1">
                    {[...Array(5)].map((_, i) => (
                      <div
                        key={i}
                        className="w-1 bg-red-400 rounded-full animate-bounce"
                        style={{ height: `${12 + Math.random() * 20}px`, animationDelay: `${i * 0.1}s` }}
                      />
                    ))}
                  </div>
                  <span className="text-red-400 font-mono text-lg font-bold">{formatTime(recordingTime)}</span>
                  <div className="flex gap-1">
                    {[...Array(5)].map((_, i) => (
                      <div
                        key={i}
                        className="w-1 bg-red-400 rounded-full animate-bounce"
                        style={{ height: `${12 + Math.random() * 20}px`, animationDelay: `${i * 0.15}s` }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {!recording ? (
                <button
                  onClick={startRecording}
                  className="group relative flex items-center gap-3 px-8 py-4 rounded-2xl font-bold text-lg overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-red-600 to-rose-600 group-hover:from-red-500 group-hover:to-rose-500 transition-all" />
                  <span className="relative text-2xl">🎙️</span>
                  <span className="relative">Start Speaking</span>
                </button>
              ) : (
                <button
                  onClick={stopRecording}
                  className="flex items-center gap-3 px-8 py-4 rounded-2xl font-bold text-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 hover:border-red-500/50 transition-all"
                >
                  <span className="w-4 h-4 rounded bg-red-500 animate-pulse" />
                  Stop & Submit Answer
                </button>
              )}

              <p className="text-slate-500 text-sm">
                {recording ? "Listening... speak clearly and click Stop when done" : "Click to record your answer"}
              </p>
            </div>
          </div>
        )}

        {/* Loading */}
        {submitting && (
          <div className="rounded-2xl border border-purple-500/30 bg-purple-500/5 p-6 mb-6">
            <div className="flex items-center gap-4">
              <div className="relative w-12 h-12 flex-shrink-0">
                <div className="absolute inset-0 border-2 border-purple-500/30 rounded-full" />
                <div className="absolute inset-0 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                <div className="absolute inset-2 border border-cyan-500/50 border-b-transparent rounded-full animate-spin" style={{ animationDirection: "reverse", animationDuration: "0.7s" }} />
              </div>
              <div>
                <p className="text-white font-semibold">Evaluating your answer...</p>
                <p className="text-slate-400 text-sm mt-1">Whisper is transcribing → Gemini is scoring</p>
              </div>
            </div>
          </div>
        )}

        {/* Feedback card */}
        {lastFeedback && (
          <div className="rounded-2xl border border-slate-700/50 bg-slate-900/60 backdrop-blur-sm p-6 mb-6 space-y-5">
            {/* Transcript */}
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Your Answer (Transcribed)</p>
              <p className="text-slate-300 italic bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
                "{lastFeedback.transcript || "No speech detected"}"
              </p>
            </div>

            {/* Scores */}
            <div className="grid grid-cols-3 gap-3">
              <ScoreCard label="Correctness" value={lastFeedback.evaluation.correctness} color="purple" />
              <ScoreCard label="Communication" value={lastFeedback.evaluation.communication} color="cyan" />
              <ScoreCard label="Confidence" value={lastFeedback.evaluation.confidence} color="indigo" />
            </div>

            {/* Feedback text */}
            <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Feedback</p>
              <p className="text-slate-300 text-sm leading-relaxed">{lastFeedback.evaluation.feedback}</p>
            </div>

            {/* Next button */}
            <button
              onClick={handleNext}
              className="w-full group relative py-4 rounded-xl font-bold text-lg overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-indigo-600 group-hover:from-purple-500 group-hover:to-indigo-500 transition-all" />
              <span className="relative flex items-center justify-center gap-2">
                {currentIndex < questions.length - 1 ? (
                  <>Next Question <span>→</span></>
                ) : (
                  <>Generate Final Report <span>🏆</span></>
                )}
              </span>
            </button>
          </div>
        )}

        {/* Question list sidebar hint */}
        <div className="flex gap-2 justify-center flex-wrap">
          {questions.map((_, i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                i < currentIndex ? "bg-green-500" : i === currentIndex ? "bg-purple-400 scale-150" : "bg-slate-700"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function ScoreCard({ label, value, color }) {
  const colors = {
    purple: { ring: "border-purple-500/30", text: "text-purple-400", bg: "bg-purple-500/10", bar: "from-purple-500 to-purple-400" },
    cyan: { ring: "border-cyan-500/30", text: "text-cyan-400", bg: "bg-cyan-500/10", bar: "from-cyan-500 to-cyan-400" },
    indigo: { ring: "border-indigo-500/30", text: "text-indigo-400", bg: "bg-indigo-500/10", bar: "from-indigo-500 to-indigo-400" },
  }[color];

  return (
    <div className={`rounded-xl border ${colors.ring} ${colors.bg} p-4 text-center`}>
      <div className={`text-3xl font-black ${colors.text}`}>{value}<span className="text-lg text-slate-500">/10</span></div>
      <div className="text-xs text-slate-500 mt-1 mb-3">{label}</div>
      <div className="h-1 bg-slate-700 rounded-full overflow-hidden">
        <div
          className={`h-full bg-gradient-to-r ${colors.bar} rounded-full transition-all duration-1000`}
          style={{ width: `${value * 10}%` }}
        />
      </div>
    </div>
  );
}

import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { uploadResume, startInterview } from "../services/api";
import { useInterview } from "../context/InterviewContext";

export default function ResumeUpload() {
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [stage, setStage] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef(null);
  const { setResumeId, setResumeData, setSessionId, setQuestions } = useInterview();
  const navigate = useNavigate();

  const handleFile = (f) => {
    if (f && f.type === "application/pdf") { setFile(f); setError(""); }
    else setError("Please upload a valid PDF file.");
  };

  const handleDrop = (e) => {
    e.preventDefault(); setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const handleSubmit = async () => {
    if (!file) return setError("Please select your resume PDF first.");
    setLoading(true); setError("");
    try {
      setStage("Parsing resume with Gemini AI...");
      const res = await uploadResume(file);
      const resume = res.data.resume;
      setResumeId(resume._id);
      setResumeData(resume);

      setStage("Generating personalized questions...");
      const sessionRes = await startInterview(resume._id);
      setSessionId(sessionRes.data.session_id);
      setQuestions(sessionRes.data.questions);

      setStage("Ready! Starting interview...");
      setTimeout(() => navigate("/interview"), 600);
    } catch (err) {
      setError(err.response?.data?.detail || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#030712] flex items-center justify-center px-4 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-purple-600/10 blur-[120px]" />

      <div className="relative z-10 w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-purple-500/30 bg-purple-500/10 text-purple-300 text-xs font-medium mb-4">
            Step 1 of 3 — Resume Upload
          </div>
          <h1 className="text-3xl font-black text-white mb-2">Upload Your Resume</h1>
          <p className="text-slate-400">We'll analyse it and craft questions just for you</p>
        </div>

        {/* Upload card */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => !loading && inputRef.current.click()}
          className={`relative rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer p-10 text-center
            ${dragging ? "border-purple-400 bg-purple-500/10" : file ? "border-green-500/50 bg-green-500/5" : "border-slate-700 bg-slate-900/50 hover:border-purple-500/50 hover:bg-purple-500/5"}
          `}
        >
          <input ref={inputRef} type="file" accept="application/pdf" className="hidden" onChange={(e) => handleFile(e.target.files[0])} />

          {file ? (
            <div className="flex flex-col items-center gap-3">
              <div className="w-16 h-16 rounded-2xl bg-green-500/20 flex items-center justify-center text-3xl">📄</div>
              <div>
                <p className="text-green-400 font-semibold text-lg">{file.name}</p>
                <p className="text-slate-500 text-sm mt-1">{(file.size / 1024).toFixed(1)} KB — PDF Resume</p>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); setFile(null); }}
                className="text-xs text-slate-500 hover:text-red-400 transition-colors mt-1"
              >
                Remove file
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl transition-all duration-300 ${dragging ? "bg-purple-500/30 scale-110" : "bg-slate-800"}`}>
                {dragging ? "✨" : "📤"}
              </div>
              <div>
                <p className="text-white font-semibold">Drop your resume here</p>
                <p className="text-slate-500 text-sm mt-1">or click to browse — PDF only</p>
              </div>
            </div>
          )}
        </div>

        {/* Skills preview */}
        {file && !loading && (
          <div className="mt-4 p-4 rounded-xl bg-slate-900/50 border border-slate-800">
            <p className="text-xs text-slate-500 mb-2">What we'll extract:</p>
            <div className="flex flex-wrap gap-2">
              {["Skills", "Projects", "Education", "Experience"].map(tag => (
                <span key={tag} className="px-2 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-xs">{tag}</span>
              ))}
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mt-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-2">
            <span>⚠️</span> {error}
          </div>
        )}

        {/* Loading stage */}
        {loading && (
          <div className="mt-4 p-4 rounded-xl bg-purple-500/10 border border-purple-500/20">
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 border-2 border-purple-500 border-t-transparent rounded-full animate-spin flex-shrink-0" />
              <p className="text-purple-300 text-sm font-medium">{stage}</p>
            </div>
            <div className="mt-3 h-1 bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-purple-500 to-cyan-500 rounded-full animate-progress" />
            </div>
          </div>
        )}

        {/* Submit button */}
        <button
          onClick={handleSubmit}
          disabled={loading || !file}
          className="mt-6 w-full relative group py-4 rounded-xl font-bold text-lg overflow-hidden disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-300"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-indigo-600 group-hover:from-purple-500 group-hover:to-indigo-500 transition-all duration-300" />
          <span className="relative flex items-center justify-center gap-2">
            {loading ? "Analyzing..." : "Analyze & Start Interview"}
            {!loading && (
              <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            )}
          </span>
        </button>
      </div>
    </div>
  );
}

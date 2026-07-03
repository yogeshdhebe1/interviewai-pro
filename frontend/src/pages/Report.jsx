import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useInterview } from "../context/InterviewContext";
import { getReport } from "../services/api";

const VERDICT_CONFIG = {
  Selected: {
    icon: "🏆",
    title: "Selected",
    subtitle: "Congratulations! You're a strong candidate.",
    gradient: "from-green-500/20 to-emerald-500/5",
    border: "border-green-500/40",
    badge: "bg-green-500/20 text-green-400 border-green-500/40",
    glow: "shadow-green-500/20",
  },
  Maybe: {
    icon: "🤔",
    title: "Maybe",
    subtitle: "You show promise but need improvement in some areas.",
    gradient: "from-yellow-500/20 to-amber-500/5",
    border: "border-yellow-500/40",
    badge: "bg-yellow-500/20 text-yellow-400 border-yellow-500/40",
    glow: "shadow-yellow-500/20",
  },
  Rejected: {
    icon: "📋",
    title: "Not Selected",
    subtitle: "Keep practicing — your next interview will be better!",
    gradient: "from-red-500/20 to-rose-500/5",
    border: "border-red-500/40",
    badge: "bg-red-500/20 text-red-400 border-red-500/40",
    glow: "shadow-red-500/20",
  },
};

export default function Report() {
  const { sessionId } = useInterview();
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");
  const [animating, setAnimating] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!sessionId) return;
    getReport(sessionId)
      .then((res) => {
        setReport(res.data);
        setTimeout(() => setAnimating(false), 300);
      })
      .catch((err) => setError(err.response?.data?.detail || "Failed to load report"));
  }, [sessionId]);

  if (!sessionId) return (
    <div className="min-h-screen bg-[#030712] flex flex-col items-center justify-center gap-4 text-slate-400">
      <p>No interview session found.</p>
      <button onClick={() => navigate("/")} className="text-purple-400 hover:underline">Start a new interview</button>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-[#030712] flex items-center justify-center text-red-400">{error}</div>
  );

  if (!report) return (
    <div className="min-h-screen bg-[#030712] flex flex-col items-center justify-center gap-6">
      <div className="relative w-20 h-20">
        <div className="absolute inset-0 border-4 border-purple-500/20 rounded-full" />
        <div className="absolute inset-0 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
        <div className="absolute inset-3 border-2 border-cyan-500/50 border-b-transparent rounded-full animate-spin" style={{ animationDirection: "reverse" }} />
      </div>
      <div className="text-center">
        <p className="text-white font-semibold text-lg">Generating your report...</p>
        <p className="text-slate-500 text-sm mt-1">Gemini is analyzing your performance</p>
      </div>
    </div>
  );

  const verdict = VERDICT_CONFIG[report.hr_decision?.verdict] || VERDICT_CONFIG.Maybe;
  const overallPct = (report.overall_score / 10) * 100;

  return (
    <div className="min-h-screen bg-[#030712] px-4 py-10 relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full bg-purple-600/10 blur-[100px]" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full bg-cyan-500/8 blur-[80px]" />

      <div className="relative z-10 max-w-3xl mx-auto space-y-6">

        {/* Header */}
        <div className="text-center mb-2">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-purple-500/30 bg-purple-500/10 text-purple-300 text-xs font-medium mb-4">
            Interview Complete ✓
          </div>
          <h1 className="text-3xl font-black text-white">Your Performance Report</h1>
        </div>

        {/* Overall score ring */}
        <div className="rounded-2xl border border-slate-700/50 bg-slate-900/60 backdrop-blur-sm p-8 flex flex-col items-center gap-4">
          <div className="relative w-36 h-36">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="42" fill="none" stroke="#1e293b" strokeWidth="8" />
              <circle
                cx="50" cy="50" r="42" fill="none"
                stroke="url(#scoreGradient)" strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 42}`}
                strokeDashoffset={`${2 * Math.PI * 42 * (1 - overallPct / 100)}`}
                className="transition-all duration-2000"
                style={{ transition: "stroke-dashoffset 2s ease" }}
              />
              <defs>
                <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#8b5cf6" />
                  <stop offset="100%" stopColor="#06b6d4" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-black text-white">{report.overall_score}</span>
              <span className="text-slate-500 text-xs">/10 Overall</span>
            </div>
          </div>
          <p className="text-slate-400 text-sm">Based on {report.technical_score !== undefined ? "all questions answered" : "your interview"}</p>
        </div>

        {/* Score grid */}
        <div className="grid grid-cols-3 gap-4">
          <MiniScore label="Technical" value={report.technical_score} color="purple" icon="💡" />
          <MiniScore label="Communication" value={report.communication_score} color="cyan" icon="🗣️" />
          <MiniScore label="Confidence" value={report.confidence_score} color="indigo" icon="⚡" />
        </div>

        {/* HR Decision */}
        <div className={`rounded-2xl border ${verdict.border} bg-gradient-to-br ${verdict.gradient} backdrop-blur-sm p-6 shadow-2xl ${verdict.glow}`}>
          <div className="flex items-start gap-4">
            <div className="text-4xl">{verdict.icon}</div>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-white font-black text-xl">HR Decision</h3>
                <span className={`px-3 py-1 rounded-full border text-sm font-bold ${verdict.badge}`}>
                  {verdict.title}
                </span>
              </div>
              <p className="text-slate-400 text-sm mb-3">{verdict.subtitle}</p>
              <div className="bg-black/20 rounded-xl p-3 border border-white/5">
                <p className="text-slate-300 text-sm leading-relaxed italic">"{report.hr_decision?.reasoning}"</p>
              </div>
            </div>
          </div>
        </div>

        {/* Strengths & Weaknesses */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ListCard title="Strengths" items={report.strengths} icon="✅" color="green" />
          <ListCard title="Weaknesses" items={report.weaknesses} icon="⚠️" color="red" />
        </div>

        {/* Improvement Suggestions */}
        <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/5 backdrop-blur-sm p-6">
          <h3 className="text-cyan-400 font-bold text-lg mb-4 flex items-center gap-2">
            <span>🚀</span> Improvement Suggestions
          </h3>
          <div className="space-y-3">
            {report.suggestions?.map((s, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400 text-xs font-bold flex-shrink-0 mt-0.5">
                  {i + 1}
                </div>
                <p className="text-slate-300 text-sm leading-relaxed">{s}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 pb-8">
          <button
            onClick={() => navigate("/")}
            className="flex-1 group relative py-4 rounded-xl font-bold text-lg overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-indigo-600 group-hover:from-purple-500 group-hover:to-indigo-500 transition-all" />
            <span className="relative">Try Another Interview 🔄</span>
          </button>
          <button
            onClick={() => window.print()}
            className="flex-1 py-4 rounded-xl font-bold text-lg border border-slate-700 text-slate-300 hover:border-slate-500 transition-all"
          >
            Print Report 🖨️
          </button>
        </div>
      </div>
    </div>
  );
}

function MiniScore({ label, value, color, icon }) {
  const c = {
    purple: { text: "text-purple-400", bg: "bg-purple-500/10", border: "border-purple-500/20", bar: "from-purple-500 to-purple-400" },
    cyan: { text: "text-cyan-400", bg: "bg-cyan-500/10", border: "border-cyan-500/20", bar: "from-cyan-500 to-cyan-400" },
    indigo: { text: "text-indigo-400", bg: "bg-indigo-500/10", border: "border-indigo-500/20", bar: "from-indigo-500 to-indigo-400" },
  }[color];

  return (
    <div className={`rounded-2xl border ${c.border} ${c.bg} p-5 text-center`}>
      <div className="text-2xl mb-2">{icon}</div>
      <div className={`text-3xl font-black ${c.text}`}>{value}<span className="text-sm text-slate-500">/10</span></div>
      <div className="text-xs text-slate-500 mt-1 mb-3">{label}</div>
      <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
        <div className={`h-full bg-gradient-to-r ${c.bar} rounded-full`} style={{ width: `${value * 10}%`, transition: "width 1.5s ease" }} />
      </div>
    </div>
  );
}

function ListCard({ title, items, icon, color }) {
  const c = {
    green: { title: "text-green-400", border: "border-green-500/20", bg: "bg-green-500/5", dot: "bg-green-500" },
    red: { title: "text-red-400", border: "border-red-500/20", bg: "bg-red-500/5", dot: "bg-red-500" },
  }[color];

  return (
    <div className={`rounded-2xl border ${c.border} ${c.bg} p-5`}>
      <h3 className={`font-bold text-lg mb-3 flex items-center gap-2 ${c.title}`}>
        <span>{icon}</span> {title}
      </h3>
      <ul className="space-y-2">
        {items?.map((item, i) => (
          <li key={i} className="flex items-start gap-2 text-slate-300 text-sm">
            <div className={`w-1.5 h-1.5 rounded-full ${c.dot} mt-1.5 flex-shrink-0`} />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

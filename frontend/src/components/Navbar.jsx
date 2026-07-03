import { useLocation, useNavigate } from "react-router-dom";

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === "/";

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        {/* Logo */}
        <button onClick={() => navigate("/")} className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-sm font-black text-white shadow-lg shadow-purple-500/30">
            AI
          </div>
          <span className="font-black text-lg">
            <span className="text-white">Interview</span>
            <span className="bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">Pro</span>
          </span>
        </button>

        {/* Nav items */}
        <div className="flex items-center gap-3">
          {!isHome && (
            <button
              onClick={() => navigate("/")}
              className="text-slate-400 hover:text-white text-sm transition-colors flex items-center gap-1"
            >
              ← Home
            </button>
          )}
          <a
            href="http://localhost:8000/docs"
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2 rounded-lg text-sm text-slate-400 hover:text-white border border-slate-700/50 hover:border-slate-600 transition-all backdrop-blur-sm bg-slate-900/30"
          >
            API Docs
          </a>
          {isHome && (
            <button
              onClick={() => navigate("/upload")}
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 transition-all shadow-lg shadow-purple-500/20"
            >
              Start Free
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}

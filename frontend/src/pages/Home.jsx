import { useNavigate } from "react-router-dom";
import { useEffect, useRef } from "react";

export default function Home() {
  const navigate = useNavigate();
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let animationId;
    let particles = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    class Particle {
      constructor() {
        this.reset();
      }
      reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2 + 0.5;
        this.speedX = (Math.random() - 0.5) * 0.4;
        this.speedY = (Math.random() - 0.5) * 0.4;
        this.opacity = Math.random() * 0.5 + 0.1;
        this.hue = Math.random() > 0.5 ? 250 : 200;
      }
      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) this.reset();
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${this.hue}, 80%, 70%, ${this.opacity})`;
        ctx.fill();
      }
    }

    for (let i = 0; i < 120; i++) particles.push(new Particle());

    const drawConnections = () => {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 100) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(139, 92, 246, ${0.08 * (1 - dist / 100)})`;
            ctx.lineWidth = 0.5;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => { p.update(); p.draw(); });
      drawConnections();
      animationId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#030712]">
      <canvas ref={canvasRef} className="absolute inset-0 z-0" />

      {/* Gradient orbs */}
      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-purple-600/20 blur-[120px] z-0 animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-cyan-500/15 blur-[100px] z-0 animate-pulse" style={{animationDelay:"1.5s"}} />
      <div className="absolute top-[40%] left-[50%] w-[300px] h-[300px] rounded-full bg-indigo-500/10 blur-[80px] z-0" />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 text-center">

        {/* Badge */}
        <div className="mb-8 inline-flex items-center gap-2 px-4 py-2 rounded-full border border-purple-500/30 bg-purple-500/10 text-purple-300 text-sm font-medium backdrop-blur-sm animate-fade-in">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-ping inline-block" />
          AI-Powered Interview Simulator
        </div>

        {/* Hero heading */}
        <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-6 leading-none animate-fade-in-up">
          <span className="text-white">Ace Every</span>
          <br />
          <span className="bg-gradient-to-r from-purple-400 via-cyan-400 to-indigo-400 bg-clip-text text-transparent">
            Interview
          </span>
          <br />
          <span className="text-white">With AI</span>
        </h1>

        <p className="text-slate-400 text-lg md:text-xl max-w-2xl mb-10 leading-relaxed animate-fade-in-up" style={{animationDelay:"0.2s"}}>
          Upload your resume. Answer AI-generated questions by voice. Get a
          detailed performance report with recruiter-grade feedback — in minutes.
        </p>

        {/* CTA buttons */}
        <div className="flex flex-col sm:flex-row gap-4 mb-20 animate-fade-in-up" style={{animationDelay:"0.4s"}}>
          <button
            onClick={() => navigate("/upload")}
            className="group relative px-8 py-4 rounded-xl font-bold text-lg overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-indigo-600 transition-all duration-300 group-hover:from-purple-500 group-hover:to-indigo-500" />
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-r from-purple-400/20 to-indigo-400/20 blur-xl" />
            <span className="relative flex items-center gap-2">
              Start Interview
              <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </span>
          </button>
          <button
            onClick={() => window.open("http://localhost:8000/docs", "_blank")}
            className="px-8 py-4 rounded-xl font-bold text-lg border border-slate-600 text-slate-300 hover:border-purple-500 hover:text-purple-300 transition-all duration-300 backdrop-blur-sm"
          >
            API Docs
          </button>
        </div>

        {/* Feature cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl w-full animate-fade-in-up" style={{animationDelay:"0.6s"}}>
          <FeatureCard
            icon="📄"
            title="Smart Resume Parsing"
            description="Gemini AI extracts your skills, projects & experience to craft personalized questions."
            gradient="from-purple-500/20 to-purple-500/5"
            border="border-purple-500/20"
          />
          <FeatureCard
            icon="🎙️"
            title="Voice-Powered Answers"
            description="Speak naturally. Whisper AI transcribes every word with high accuracy."
            gradient="from-cyan-500/20 to-cyan-500/5"
            border="border-cyan-500/20"
          />
          <FeatureCard
            icon="📊"
            title="Deep AI Evaluation"
            description="Get scored on correctness, communication & confidence with an HR verdict."
            gradient="from-indigo-500/20 to-indigo-500/5"
            border="border-indigo-500/20"
          />
        </div>

        {/* Stats row */}
        <div className="flex flex-wrap justify-center gap-8 mt-16 animate-fade-in-up" style={{animationDelay:"0.8s"}}>
          {[
            { value: "6+", label: "AI Questions" },
            { value: "3", label: "Score Dimensions" },
            { value: "100%", label: "Free to Use" },
            { value: "< 2min", label: "Full Report" },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-3xl font-black bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">{s.value}</div>
              <div className="text-slate-500 text-sm mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, description, gradient, border }) {
  return (
    <div className={`group relative rounded-2xl border ${border} bg-gradient-to-b ${gradient} backdrop-blur-sm p-6 text-left hover:scale-105 transition-all duration-300 cursor-default`}>
      <div className="text-3xl mb-4">{icon}</div>
      <h3 className="text-white font-bold text-lg mb-2">{title}</h3>
      <p className="text-slate-400 text-sm leading-relaxed">{description}</p>
    </div>
  );
}

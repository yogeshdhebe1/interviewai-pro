import HRDecisionBadge from "./HRDecisionBadge";

export default function ReportCard({ report }) {
  return (
    <div className="max-w-3xl mx-auto bg-slate-800 rounded-2xl p-8 shadow-xl space-y-6">
      <h2 className="text-2xl font-bold">Interview Performance Report</h2>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <ScoreBox label="Technical" value={report.technical_score} />
        <ScoreBox label="Communication" value={report.communication_score} />
        <ScoreBox label="Confidence" value={report.confidence_score} />
        <ScoreBox label="Overall" value={report.overall_score} highlight />
      </div>

      <HRDecisionBadge decision={report.hr_decision} />

      <Section title="Strengths" items={report.strengths} color="text-green-400" />
      <Section title="Weaknesses" items={report.weaknesses} color="text-red-400" />
      <Section
        title="Improvement Suggestions"
        items={report.suggestions}
        color="text-secondary"
      />
    </div>
  );
}

function ScoreBox({ label, value, highlight }) {
  return (
    <div
      className={`rounded-xl p-4 text-center ${
        highlight ? "bg-primary/20 border border-primary" : "bg-slate-900"
      }`}
    >
      <p className="text-3xl font-bold">{value}</p>
      <p className="text-sm text-slate-400 mt-1">{label}</p>
    </div>
  );
}

function Section({ title, items, color }) {
  return (
    <div>
      <h3 className={`font-semibold mb-2 ${color}`}>{title}</h3>
      <ul className="list-disc list-inside text-slate-300 space-y-1">
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

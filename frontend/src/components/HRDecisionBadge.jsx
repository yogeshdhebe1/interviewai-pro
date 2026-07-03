export default function HRDecisionBadge({ decision }) {
  const colors = {
    Selected: "bg-green-500/20 text-green-400 border-green-500",
    Maybe: "bg-yellow-500/20 text-yellow-400 border-yellow-500",
    Rejected: "bg-red-500/20 text-red-400 border-red-500",
  };

  return (
    <div className={`border rounded-xl p-4 ${colors[decision.verdict]}`}>
      <p className="text-lg font-bold mb-1">HR Decision: {decision.verdict}</p>
      <p className="text-sm text-slate-300">{decision.reasoning}</p>
    </div>
  );
}

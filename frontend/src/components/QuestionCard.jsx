export default function QuestionCard({ question, index, total }) {
  const difficultyColor = {
    easy: "bg-green-500/20 text-green-400",
    medium: "bg-yellow-500/20 text-yellow-400",
    hard: "bg-red-500/20 text-red-400",
  };

  return (
    <div className="bg-slate-800 rounded-2xl p-8 shadow-xl w-full max-w-2xl">
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm text-slate-400">
          Question {index + 1} / {total}
        </span>
        <span
          className={`text-xs px-3 py-1 rounded-full ${difficultyColor[question.difficulty]}`}
        >
          {question.difficulty.toUpperCase()} · {question.type.toUpperCase()}
        </span>
      </div>
      <h3 className="text-xl font-semibold leading-relaxed">
        {question.question_text}
      </h3>
      {question.skill_tag && (
        <p className="text-sm text-secondary mt-2">Topic: {question.skill_tag}</p>
      )}
    </div>
  );
}

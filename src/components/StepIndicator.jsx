const labels = ["Details", "Location & Photo", "Review"];

export default function StepIndicator({ current }) {
  return (
    <div className="flex items-center justify-between mb-8">
      {labels.map((label, i) => {
        const number = i + 1;
        const done = number < current;
        const active = number === current;
        return (
          <div key={label} className="flex-1 flex items-center">
            <div className="flex flex-col items-center">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center font-semibold text-sm
                ${done || active ? "bg-blue-600 text-white" : "bg-slate-200 text-slate-500"}`}
              >
                {done ? "✓" : number}
              </div>
              <span className={`mt-1 text-xs ${active ? "text-blue-600 font-medium" : "text-slate-500"}`}>
                {label}
              </span>
            </div>
            {number < labels.length && (
              <div className={`flex-1 h-1 mx-2 rounded ${done ? "bg-blue-600" : "bg-slate-200"}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}
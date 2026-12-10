import { CheckCircle2, Clock, Trophy } from "lucide-react";

const ModelCardGrid = ({ models }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {models.map((item, idx) => {
        const isSelected = Boolean(item.selected);
        return (
          <article
            key={item.id}
            className={`p-4 sm:p-5 rounded-2xl border-2 transition-all duration-200 flex flex-col justify-between ${
              isSelected
                ? "border-emerald-500 dark:border-emerald-400 bg-emerald-50/90 dark:bg-emerald-500/15 shadow-[0_0_26px_rgba(16,185,129,0.22)]"
                : "border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-slate-950/60 hover:border-blue-300 dark:hover:border-cyan-500/40"
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400">
                  #{idx + 1} · {item.category}
                </span>
                {isSelected ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[9px] font-mono font-bold uppercase tracking-wider shadow-xs">
                    <Trophy size={10} />
                    <span>HIGHEST ACC · SELECTED</span>
                  </span>
                ) : (
                  <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                    Evaluated
                  </span>
                )}
              </div>

              <h3
                className={`mt-2.5 text-sm font-bold leading-snug ${
                  isSelected
                    ? "text-emerald-950 dark:text-emerald-200"
                    : "text-slate-900 dark:text-white"
                }`}
              >
                {item.name}
              </h3>

              {/* Primary Accuracy */}
              <div className="mt-3 flex items-baseline justify-between font-mono">
                <span className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Accuracy
                </span>
                <strong
                  className={`text-xl font-black ${
                    isSelected
                      ? "text-emerald-700 dark:text-emerald-300"
                      : "text-slate-900 dark:text-white"
                  }`}
                >
                  {item.accuracy.toFixed(2)}%
                </strong>
              </div>

              <div className="mt-1.5 w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    isSelected
                      ? "bg-gradient-to-r from-emerald-500 to-cyan-500"
                      : "bg-blue-500/75 dark:bg-cyan-500/65"
                  }`}
                  style={{ width: `${Math.min(100, item.accuracy)}%` }}
                />
              </div>

              {/* Secondary Metrics */}
              <div className="mt-3.5 grid grid-cols-2 gap-2 font-mono text-[11px]">
                <div className="px-2.5 py-1.5 rounded-lg bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200/70 dark:border-white/5 flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">AUC</span>
                  <strong className="text-blue-600 dark:text-cyan-400">
                    {item.roc_auc.toFixed(2)}%
                  </strong>
                </div>
                <div className="px-2.5 py-1.5 rounded-lg bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200/70 dark:border-white/5 flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">F1</span>
                  <strong className="text-purple-600 dark:text-purple-400">
                    {item.f1_score.toFixed(2)}%
                  </strong>
                </div>
                <div className="px-2.5 py-1.5 rounded-lg bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200/70 dark:border-white/5 flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Prec</span>
                  <strong className="text-slate-800 dark:text-slate-200">
                    {item.precision.toFixed(1)}%
                  </strong>
                </div>
                <div className="px-2.5 py-1.5 rounded-lg bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200/70 dark:border-white/5 flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Rec</span>
                  <strong className="text-slate-800 dark:text-slate-200">
                    {item.recall.toFixed(1)}%
                  </strong>
                </div>
              </div>
            </div>

            <div className="mt-3.5 pt-2.5 border-t border-slate-200/70 dark:border-white/10 flex items-center justify-between text-[10px] font-mono">
              <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                <Clock size={11} />
                {item.training_time_sec.toFixed(2)}s
              </span>
              {isSelected ? (
                <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 size={11} />
                  Applied for Prediction
                </span>
              ) : (
                <span className="text-slate-400 dark:text-slate-500">Benchmarked</span>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
};

export default ModelCardGrid;

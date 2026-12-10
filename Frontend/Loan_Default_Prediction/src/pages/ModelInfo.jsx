import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  Database,
  Layers,
  CheckCircle2,
  Cpu,
  Target,
  Workflow,
  Settings2,
  PieChart,
  Trophy,
  Award,
  ArrowUpDown,
  Clock,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useModelMetrics } from "../hooks/useModelMetrics";

const SORT_OPTIONS = [
  { key: "accuracy", label: "Accuracy" },
  { key: "roc_auc", label: "ROC-AUC" },
  { key: "f1_score", label: "F1-Score" },
  { key: "training_time_sec", label: "Fastest" },
];

const FEATURE_BAR_GRADIENTS = [
  "from-blue-600 to-cyan-500",
  "from-indigo-600 to-purple-500",
  "from-emerald-600 to-teal-500",
  "from-amber-500 to-yellow-500",
  "from-blue-500 to-cyan-400",
  "from-purple-500 to-pink-500",
];

const FEATURE_TEXT_COLORS = [
  "text-blue-600 dark:text-cyan-400",
  "text-indigo-600 dark:text-purple-400",
  "text-emerald-600 dark:text-emerald-400",
  "text-amber-600 dark:text-amber-400",
  "text-blue-600 dark:text-cyan-400",
  "text-purple-600 dark:text-purple-400",
];

const ModelInfo = () => {
  const navigate = useNavigate();
  const { metrics, source } = useModelMetrics();
  const [sortBy, setSortBy] = useState("accuracy");

  const selectedModel = metrics.selected_model;
  const allModels = useMemo(() => metrics.models || [], [metrics.models]);
  const datasetInfo = metrics.dataset_info || {};
  const featureImportances = (metrics.feature_importances || []).slice(0, 6);

  const sortedModels = useMemo(() => {
    const copy = [...allModels];
    copy.sort((a, b) => {
      if (sortBy === "training_time_sec") {
        return a.training_time_sec - b.training_time_sec;
      }
      return b[sortBy] - a[sortBy];
    });
    return copy;
  }, [allModels, sortBy]);

  return (
    <div className="min-h-screen bg-transparent text-slate-900 dark:text-slate-100 font-sans pb-24">
      <Navbar />

      <main>
        <section className="pt-8 sm:pt-12 pb-4">
          <div className="w-[min(1140px,94%)] mx-auto">
            <button
              type="button"
              className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-cyan-400 transition-colors duration-200 cursor-pointer group"
              onClick={() => navigate("/")}
            >
              <ArrowLeft size={16} className="arrow-slide-left" />
              <span>RETURN TO TELEMETRY HUB</span>
            </button>

            <div className="mt-6 text-center">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-50 dark:bg-purple-500/10 border border-indigo-200 dark:border-purple-500/30 text-indigo-700 dark:text-purple-300 text-[10px] font-mono font-semibold tracking-widest uppercase shadow-xs">
                <Brain size={13} className="text-indigo-600 dark:text-purple-400" />
                <span>CLASSIFICATION MODEL BENCHMARK & AUTO-SELECTION</span>
              </div>

              <h1 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 dark:text-white">
                Model Architecture & Benchmarks
              </h1>

              <p className="mt-2.5 max-w-2xl mx-auto text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                All {allModels.length} supervised classification models trained on the loan default
                dataset. The model achieving the highest test accuracy is automatically selected
                and deployed for live risk prediction.
              </p>
            </div>

            {/* ================= HERO SELECTED MODEL CARD ================= */}
            <article className="hover-card mt-8 p-6 sm:p-8 rounded-3xl border-2 border-emerald-500/50 dark:border-emerald-400/50 shadow-[0_0_30px_rgba(16,185,129,0.12)] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600 text-white flex items-center justify-center flex-shrink-0 shadow-md">
                  <Trophy size={28} />
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold text-emerald-700 dark:text-emerald-300 tracking-wider uppercase px-2.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30">
                      <CheckCircle2 size={12} />
                      <span>SELECTED PRODUCTION MODEL</span>
                    </span>
                    <span className="text-[10px] font-mono font-bold text-blue-700 dark:text-cyan-400 tracking-wider uppercase px-2 py-0.5 rounded bg-blue-50 dark:bg-cyan-500/10 border border-blue-200 dark:border-cyan-500/20">
                      {selectedModel.category}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1.5">
                    {selectedModel.name}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 font-normal">
                    Selected automatically out of {allModels.length} classifiers with{" "}
                    <strong className="font-mono text-emerald-600 dark:text-emerald-400">
                      {selectedModel.accuracy}% accuracy
                    </strong>{" "}
                    and{" "}
                    <strong className="font-mono text-blue-600 dark:text-cyan-400">
                      {selectedModel.roc_auc}% ROC-AUC
                    </strong>{" "}
                    ({selectedModel.training_time_sec}s training time).
                  </p>
                </div>
              </div>

              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs font-mono font-bold self-start md:self-center flex-shrink-0 shadow-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>
                  ACTIVE ({source === "live" ? "LIVE API" : "BENCHMARKED"})
                </span>
              </div>
            </article>

            {/* ================= STAT CARDS ================= */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mt-6">
              <div className="hover-card p-5 rounded-2xl border flex items-center gap-4 shadow-xs">
                <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 text-blue-600 dark:text-cyan-400 flex items-center justify-center flex-shrink-0">
                  <Database size={20} />
                </div>
                <div>
                  <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 uppercase tracking-wider block font-semibold">
                    Benchmark Dataset
                  </span>
                  <strong className="text-base font-extrabold text-slate-900 dark:text-white font-mono block">
                    {(datasetInfo.total_samples || 255347).toLocaleString()} Rows
                  </strong>
                  <small className="text-[11px] text-blue-600 dark:text-cyan-400 font-mono font-bold">
                    80/20 Stratified Split
                  </small>
                </div>
              </div>

              <div className="hover-card p-5 rounded-2xl border flex items-center gap-4 shadow-xs">
                <div className="w-11 h-11 rounded-xl bg-purple-50 dark:bg-purple-500/10 border border-purple-200 dark:border-purple-500/20 text-purple-600 dark:text-purple-400 flex items-center justify-center flex-shrink-0">
                  <Layers size={20} />
                </div>
                <div>
                  <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 uppercase tracking-wider block font-semibold">
                    Input Features
                  </span>
                  <strong className="text-base font-extrabold text-slate-900 dark:text-white font-mono block">
                    {datasetInfo.num_features || 16} Vectors
                  </strong>
                  <small className="text-[11px] text-purple-600 dark:text-purple-400 font-mono font-bold">
                    StandardScaler Space
                  </small>
                </div>
              </div>

              <div className="hover-card p-5 rounded-2xl border flex items-center gap-4 shadow-xs">
                <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0">
                  <Target size={20} />
                </div>
                <div>
                  <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 uppercase tracking-wider block font-semibold">
                    Top Accuracy
                  </span>
                  <strong className="text-base font-extrabold text-slate-900 dark:text-white font-mono block">
                    {selectedModel.accuracy}%
                  </strong>
                  <small className="text-[11px] text-emerald-600 dark:text-emerald-400 font-mono font-bold">
                    {selectedModel.name.split(" ")[0]} Winner
                  </small>
                </div>
              </div>

              <div className="hover-card p-5 rounded-2xl border flex items-center gap-4 shadow-xs">
                <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center flex-shrink-0">
                  <Cpu size={20} />
                </div>
                <div>
                  <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 uppercase tracking-wider block font-semibold">
                    Models Evaluated
                  </span>
                  <strong className="text-base font-extrabold text-slate-900 dark:text-white font-mono block">
                    {allModels.length} Classifiers
                  </strong>
                  <small className="text-[11px] text-amber-600 dark:text-amber-400 font-mono font-bold">
                    Auto-Selected Best
                  </small>
                </div>
              </div>
            </div>

            {/* ================= ALL CLASSIFICATION MODELS LIST & HIGHLIGHT ================= */}
            <section className="hover-card mt-6 p-6 sm:p-8 rounded-3xl border shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-white/10 pb-5">
                <div>
                  <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider inline-flex items-center gap-1.5">
                    <Award size={13} />
                    <span>COMPLETE CLASSIFICATION LEADERBOARD</span>
                  </span>
                  <h2
                    id="models-benchmark-heading"
                    className="text-xl font-bold text-slate-900 dark:text-white mt-1"
                  >
                    All Trained Classification Models ({allModels.length})
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Highlighted row indicates the selected model with highest test accuracy used by the prediction API.
                  </p>
                </div>

                {/* Sort controls */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 mr-1 inline-flex items-center gap-1">
                    <ArrowUpDown size={12} />
                    Sort:
                  </span>
                  {SORT_OPTIONS.map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setSortBy(opt.key)}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-semibold cursor-pointer transition-colors ${
                        sortBy === opt.key
                          ? "bg-blue-600 text-white shadow-xs"
                          : "bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div
                tabIndex={0}
                role="region"
                aria-labelledby="models-benchmark-heading"
                className="models-table-wrapper mt-5 rounded-2xl border border-slate-200/80 dark:border-white/10"
              >
                <table className="models-table text-left text-xs">
                  <caption className="sr-only">
                    Comparison of all trained classification models with the highest accuracy model highlighted as selected.
                  </caption>
                  <thead className="bg-slate-100/95 dark:bg-slate-900/95 text-[10px] font-mono uppercase tracking-wider text-slate-600 dark:text-slate-300 backdrop-blur-md">
                    <tr>
                      <th scope="col" className="py-3.5 px-3 font-bold">Rank</th>
                      <th scope="col" className="py-3.5 px-4 font-bold">Classification Model</th>
                      <th scope="col" className="py-3.5 px-3 font-bold">Family</th>
                      <th scope="col" className="py-3.5 px-4 font-bold">Accuracy</th>
                      <th scope="col" className="py-3.5 px-3 font-bold">ROC-AUC</th>
                      <th scope="col" className="py-3.5 px-3 font-bold">Precision</th>
                      <th scope="col" className="py-3.5 px-3 font-bold">Recall</th>
                      <th scope="col" className="py-3.5 px-3 font-bold">F1-Score</th>
                      <th scope="col" className="py-3.5 px-3 font-bold">Time</th>
                      <th scope="col" className="py-3.5 px-4 font-bold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                    {sortedModels.map((item, idx) => {
                      const isSelected = Boolean(item.selected);
                      return (
                        <tr
                          key={item.id}
                          className={
                            isSelected
                              ? "bg-emerald-50/90 dark:bg-emerald-500/15 ring-2 ring-inset ring-emerald-500/70 dark:ring-emerald-400/70 shadow-sm"
                              : "bg-white/60 dark:bg-slate-950/40 hover:bg-slate-50 dark:hover:bg-slate-900/70 transition-colors"
                          }
                        >
                          <td className="py-3.5 px-3 font-mono font-bold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                            {isSelected ? (
                              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                                <Trophy size={13} />
                                <span>#1</span>
                              </span>
                            ) : (
                              <span>#{idx + 1}</span>
                            )}
                          </td>

                          <th
                            scope="row"
                            className={`py-3.5 px-4 font-bold whitespace-nowrap ${
                              isSelected
                                ? "bg-emerald-50 dark:bg-emerald-950/80 text-emerald-900 dark:text-emerald-200"
                                : "bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span>{item.name}</span>
                              {isSelected && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase tracking-wider bg-emerald-600 text-white shadow-xs">
                                  <CheckCircle2 size={10} />
                                  <span>SELECTED</span>
                                </span>
                              )}
                            </div>
                          </th>

                          <td className="py-3.5 px-3 font-mono text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                            {item.category}
                          </td>

                          <td className="py-3.5 px-4 font-mono whitespace-nowrap">
                            <div className="flex items-center gap-2.5">
                              <span
                                className={`font-extrabold ${
                                  isSelected
                                    ? "text-emerald-700 dark:text-emerald-300"
                                    : "text-slate-900 dark:text-white"
                                }`}
                              >
                                {item.accuracy.toFixed(2)}%
                              </span>
                              <div className="w-16 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden hidden sm:block">
                                <div
                                  className={`h-full rounded-full ${
                                    isSelected
                                      ? "bg-gradient-to-r from-emerald-500 to-cyan-500"
                                      : "bg-blue-500/70 dark:bg-cyan-500/60"
                                  }`}
                                  style={{ width: `${Math.min(100, item.accuracy)}%` }}
                                />
                              </div>
                            </div>
                          </td>

                          <td className="py-3.5 px-3 font-mono font-semibold text-blue-600 dark:text-cyan-400 whitespace-nowrap">
                            {item.roc_auc.toFixed(2)}%
                          </td>

                          <td className="py-3.5 px-3 font-mono text-slate-700 dark:text-slate-300 whitespace-nowrap">
                            {item.precision.toFixed(2)}%
                          </td>

                          <td className="py-3.5 px-3 font-mono text-slate-700 dark:text-slate-300 whitespace-nowrap">
                            {item.recall.toFixed(2)}%
                          </td>

                          <td className="py-3.5 px-3 font-mono font-semibold text-purple-600 dark:text-purple-400 whitespace-nowrap">
                            {item.f1_score.toFixed(2)}%
                          </td>

                          <td className="py-3.5 px-3 font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1">
                              <Clock size={11} />
                              {item.training_time_sec.toFixed(2)}s
                            </span>
                          </td>

                          <td className="py-3.5 px-4 whitespace-nowrap">
                            {isSelected ? (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[10px] font-mono font-bold shadow-xs">
                                <CheckCircle2 size={12} />
                                <span>ACTIVE WINNER</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 text-[10px] font-mono font-semibold border border-slate-200 dark:border-white/10">
                                Evaluated
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            {/* ================= METRICS & SPECS FOR SELECTED MODEL ================= */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
              <div className="hover-card p-6 sm:p-8 rounded-3xl border shadow-sm">
                <div className="flex items-start justify-between border-b border-slate-100 dark:border-white/10 pb-4">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-blue-600 dark:text-cyan-400 uppercase tracking-wider">
                      SELECTED MODEL VALIDATION
                    </span>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                      {selectedModel.name} Metrics
                    </h3>
                  </div>
                  <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-cyan-500/10 text-blue-600 dark:text-cyan-400 flex items-center justify-center">
                    <CheckCircle2 size={18} />
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  <div>
                    <div className="flex justify-between text-xs font-mono text-slate-600 dark:text-slate-300 mb-1.5 font-semibold">
                      <span>Test Accuracy</span>
                      <strong className="text-emerald-600 dark:text-emerald-400 font-bold">
                        {selectedModel.accuracy}%
                      </strong>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-950 overflow-hidden border border-slate-200/80 dark:border-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 transition-all duration-700"
                        style={{ width: `${selectedModel.accuracy}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-mono text-slate-600 dark:text-slate-300 mb-1.5 font-semibold">
                      <span>ROC - AUC Score</span>
                      <strong className="text-blue-600 dark:text-cyan-400 font-bold">
                        {selectedModel.roc_auc}%
                      </strong>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-950 overflow-hidden border border-slate-200/80 dark:border-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 transition-all duration-700"
                        style={{ width: `${selectedModel.roc_auc}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-mono text-slate-600 dark:text-slate-300 mb-1.5 font-semibold">
                      <span>Precision (Default Class)</span>
                      <strong className="text-slate-900 dark:text-white font-bold">
                        {selectedModel.precision}%
                      </strong>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-950 overflow-hidden border border-slate-200/80 dark:border-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-purple-500 transition-all duration-700"
                        style={{ width: `${selectedModel.precision}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-mono text-slate-600 dark:text-slate-300 mb-1.5 font-semibold">
                      <span>Recall Rate (Sensitivity)</span>
                      <strong className="text-slate-900 dark:text-white font-bold">
                        {selectedModel.recall}%
                      </strong>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-950 overflow-hidden border border-slate-200/80 dark:border-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-purple-600 to-pink-500 transition-all duration-700"
                        style={{ width: `${selectedModel.recall}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-mono text-slate-600 dark:text-slate-300 mb-1.5 font-semibold">
                      <span>Harmonic F1-Score</span>
                      <strong className="text-purple-600 dark:text-purple-400 font-bold">
                        {selectedModel.f1_score}%
                      </strong>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-950 overflow-hidden border border-slate-200/80 dark:border-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-700"
                        style={{ width: `${selectedModel.f1_score}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-white/10 flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  <span>Selection Criterion: {metrics.selection_criterion}</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                    Zero Leakage Split
                  </span>
                </div>
              </div>

              {/* Pipeline & Dataset Metadata */}
              <div className="hover-card p-6 sm:p-8 rounded-3xl border shadow-sm">
                <div className="flex items-start justify-between border-b border-slate-100 dark:border-white/10 pb-4">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-indigo-600 dark:text-purple-400 uppercase tracking-wider">
                      SELECTION CONFIGURATION
                    </span>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                      Training & Selection Matrix
                    </h3>
                  </div>
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-purple-500/10 text-indigo-600 dark:text-purple-400 flex items-center justify-center">
                    <Settings2 size={18} />
                  </div>
                </div>

                <div className="mt-6 space-y-3 font-mono text-xs">
                  <div className="p-3 rounded-xl bg-emerald-50/80 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-between">
                    <span className="text-emerald-700 dark:text-emerald-300 font-semibold">selected_model</span>
                    <strong className="text-emerald-900 dark:text-white">{selectedModel.name}</strong>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200/80 dark:border-white/5 flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">model_family</span>
                    <strong className="text-slate-900 dark:text-white">{selectedModel.category}</strong>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200/80 dark:border-white/5 flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">train_samples</span>
                    <strong className="text-blue-600 dark:text-cyan-400">
                      {(datasetInfo.train_samples || 204277).toLocaleString()}
                    </strong>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200/80 dark:border-white/5 flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">test_samples</span>
                    <strong className="text-slate-900 dark:text-white">
                      {(datasetInfo.test_samples || 51070).toLocaleString()}
                    </strong>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200/80 dark:border-white/5 flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">preprocessing</span>
                    <strong className="text-emerald-600 dark:text-emerald-400">LabelEncoder + StandardScaler</strong>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200/80 dark:border-white/5 flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">training_time</span>
                    <strong className="text-purple-600 dark:text-purple-400">{selectedModel.training_time_sec}s</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* ================= FEATURE IMPORTANCE ================= */}
            <div className="hover-card mt-6 p-6 sm:p-8 rounded-3xl border shadow-sm">
              <div className="flex items-start justify-between border-b border-slate-100 dark:border-white/10 pb-4">
                <div>
                  <span className="text-[10px] font-mono font-bold text-blue-600 dark:text-cyan-400 uppercase tracking-wider">
                    INTERPRETABLE MACHINE LEARNING (PERMUTATION IMPORTANCE)
                  </span>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                    Top Feature Importance Rankings ({selectedModel.name})
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <PieChart size={20} />
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                {featureImportances.map((feat, idx) => {
                  const gradient = FEATURE_BAR_GRADIENTS[idx % FEATURE_BAR_GRADIENTS.length];
                  const textColor = FEATURE_TEXT_COLORS[idx % FEATURE_TEXT_COLORS.length];
                  const maxImp = featureImportances[0]?.importance || 100;
                  const barWidth = Math.min(100, Math.max(8, Math.round((feat.importance / maxImp) * 100)));

                  return (
                    <div key={feat.key}>
                      <div className="flex justify-between text-xs font-mono text-slate-700 dark:text-slate-300 mb-1">
                        <span className="font-bold">
                          {idx + 1}. {feat.name}
                        </span>
                        <strong className={`${textColor} font-bold`}>
                          {feat.importance}% Impact
                        </strong>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-950 overflow-hidden border border-slate-200/80 dark:border-white/10">
                        <div
                          className={`h-full rounded-full bg-gradient-to-r ${gradient} transition-all duration-700`}
                          style={{ width: `${barWidth}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ================= PIPELINE STAGES ================= */}
            <div className="hover-card mt-6 p-6 sm:p-8 rounded-3xl border shadow-sm">
              <div className="flex items-start justify-between border-b border-slate-100 dark:border-white/10 pb-4">
                <div>
                  <span className="text-[10px] font-mono font-bold text-indigo-600 dark:text-purple-400 uppercase tracking-wider">
                    END-TO-END INFERENCE LIFECYCLE
                  </span>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                    Automated Selection & Inference Flow
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-purple-500/10 text-indigo-600 dark:text-purple-400 flex items-center justify-center">
                  <Workflow size={20} />
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200/80 dark:border-white/5 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-blue-600 dark:text-cyan-400 px-2 py-0.5 rounded bg-blue-50 dark:bg-cyan-500/10 border border-blue-200 dark:border-cyan-500/20">
                      STEP 01
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-2.5">
                      Vector Preprocessing
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed font-normal">
                      16 borrower attributes encoded with LabelEncoder and standardized with StandardScaler.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200/80 dark:border-white/5 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-purple-600 dark:text-purple-400 px-2 py-0.5 rounded bg-purple-50 dark:bg-purple-500/10 border border-purple-200 dark:border-purple-500/20">
                      STEP 02
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-2.5">
                      Multi-Model Training
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed font-normal">
                      {allModels.length} scikit-learn classifiers trained and benchmarked on the stratified test split.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200/80 dark:border-white/5 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20">
                      STEP 03
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-2.5">
                      Highest-Accuracy Selection
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed font-normal">
                      {selectedModel.name} achieved {selectedModel.accuracy}% accuracy and was serialized to model.pkl.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200/80 dark:border-white/5 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-cyan-600 dark:text-amber-400 px-2 py-0.5 rounded bg-cyan-50 dark:bg-amber-500/10 border border-cyan-200 dark:border-amber-500/20">
                      STEP 04
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-2.5">
                      Real-Time API Inference
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed font-normal">
                      Flask API serves calibrated default probabilities and feature attribution drivers.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* ================= BOTTOM CTA ================= */}
            <div className="mt-8 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-blue-50 via-indigo-50 to-cyan-50 dark:from-blue-950/60 dark:via-indigo-950/60 dark:to-purple-950/60 border border-blue-200/80 dark:border-cyan-500/30 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Ready to test {selectedModel.name} live?
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 font-normal">
                  Enter custom borrower parameters and receive real-time default probabilities from the selected model.
                </p>
              </div>

              <button
                type="button"
                className="btn-primary relative overflow-hidden w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 rounded-xl text-xs font-mono font-bold text-white cursor-pointer group"
                onClick={() => navigate("/prediction")}
              >
                <span>Launch Prediction Console</span>
                <ArrowRight size={17} className="arrow-slide-right text-blue-100" />
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default ModelInfo;

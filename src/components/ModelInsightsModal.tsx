import { useEffect } from 'react';
import { BrainCircuit, CheckCircle2, Database, Layers, ShieldCheck, X } from 'lucide-react';
import { PLATFORMS } from '../data/mockCatalog';
import { STORE_ATLAS_CALIBRATION, TRAINED_MODEL_REPORTS } from '../services/mlPredictor';

interface ModelInsightsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ModelInsightsModal({ isOpen, onClose }: ModelInsightsModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-zinc-950/55 backdrop-blur-[2px] p-0 md:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ml-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full md:max-w-3xl rounded-t-2xl md:rounded-2xl border border-[#EAE6E1] bg-white p-5 shadow-2xl dark:border-[#1E293B] dark:bg-[#131A26] animate-subtle-pop max-h-[90vh] overflow-y-auto terminal-scroll"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#EAE6E1] pb-3.5 dark:border-[#1E293B]">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-orange-700 dark:border-orange-500/30 dark:bg-orange-500/15 dark:text-orange-300">
              <BrainCircuit className="h-3.5 w-3.5" />
              Live In-Browser Scikit-Learn Inference
            </div>
            <h2
              id="ml-modal-title"
              className="mt-1.5 text-lg font-extrabold text-zinc-900 dark:text-white"
            >
              Trained Quick-Commerce Data Models
            </h2>
            <p className="text-xs text-zinc-500 dark:text-slate-400">
              Leak-free pipelines trained on Blinkit (8,523), Zepto (1,818 deduped SKUs), Orders (841 txns), and Store Atlas ({STORE_ATLAS_CALIBRATION.totalSampleStores} stores across {STORE_ATLAS_CALIBRATION.appsCovered} apps).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#EAE6E1] p-1.5 text-zinc-500 hover:bg-orange-50 hover:text-orange-600 dark:border-[#243044] dark:text-slate-400 dark:hover:bg-[#1A2333]"
            aria-label="Close ML scorecard"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Store Atlas Empirical Bayes Calibration */}
        <div className="mt-4 rounded-xl border border-[#EAE6E1] bg-[#FAF8F5] p-3.5 dark:border-[#1E293B] dark:bg-[#0E141F]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-800 dark:text-slate-100">
              <Layers className="h-4 w-4 text-orange-600 dark:text-orange-400" />
              <span>Store Atlas Empirical Bayes Calibration (k={STORE_ATLAS_CALIBRATION.shrinkagePriorWeight})</span>
            </div>
            <span className="tabular-nums text-[11px] font-semibold text-zinc-500 dark:text-slate-400">
              Global Prior: {STORE_ATLAS_CALIBRATION.globalDiscountPct}% avg disc • {STORE_ATLAS_CALIBRATION.globalBelowMrpPct}% &lt;MRP
            </span>
          </div>

          <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-5 gap-2">
            {PLATFORMS.map((p) => {
              const eb = STORE_ATLAS_CALIBRATION.platforms[p.id];
              return (
                <div
                  key={p.id}
                  className="relative rounded-xl border border-[#EAE6E1] bg-white px-2.5 py-2 dark:border-[#1E293B] dark:bg-[#131A26]"
                >
                  <span
                    className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full"
                    style={{ backgroundColor: p.color }}
                  />
                  <div className="pl-1 text-[11px] font-bold text-zinc-900 dark:text-white truncate">
                    {p.name.replace('Swiggy ', '').replace('BigBasket ', '')}
                  </div>
                  <div className="pl-1 mt-1 text-xs font-extrabold tabular-nums text-orange-600 dark:text-orange-400">
                    {eb.shrunkDiscountPct}% disc
                  </div>
                  <div className="pl-1 text-[10px] text-zinc-500 dark:text-slate-400 tabular-nums">
                    {eb.shrunkBelowMrpPct}% &lt;MRP • {Math.round(eb.shrunkInStockRate * 100)}% stock
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Model Benchmark Cards */}
        <div className="mt-4 space-y-3">
          {TRAINED_MODEL_REPORTS.map((rep) => {
            const tm = rep.testMetrics as Record<string, unknown>;
            const isClf = 'rocAuc' in tm;

            return (
              <div
                key={rep.task}
                className="rounded-xl border border-[#EAE6E1] bg-white p-3.5 dark:border-[#1E293B] dark:bg-[#0E141F]"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <h3 className="text-xs font-extrabold text-zinc-900 dark:text-white">
                        {rep.task}
                      </h3>
                    </div>
                    <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-slate-400">
                      {rep.splitStrategy}
                    </p>
                  </div>
                  <span className="rounded-lg border border-orange-200 bg-orange-50 px-2 py-1 text-[11px] font-bold text-orange-700 dark:border-orange-500/30 dark:bg-orange-500/15 dark:text-orange-300 shrink-0">
                    Winner: {rep.selectedModel}
                  </span>
                </div>

                <div className="mt-2.5 flex flex-wrap gap-2 text-[11px] tabular-nums">
                  {isClf ? (
                    <>
                      <span className="rounded-md bg-[#FAF8F5] border border-[#EAE6E1] px-2 py-1 dark:bg-[#131A26] dark:border-[#1E293B]">
                        ROC-AUC: <strong>{String(tm.rocAuc)}</strong>
                      </span>
                      <span className="rounded-md bg-[#FAF8F5] border border-[#EAE6E1] px-2 py-1 dark:bg-[#131A26] dark:border-[#1E293B]">
                        PR-AUC: <strong>{String(tm.prAuc)}</strong>
                      </span>
                      <span className="rounded-md bg-[#FAF8F5] border border-[#EAE6E1] px-2 py-1 dark:bg-[#131A26] dark:border-[#1E293B]">
                        F1 (@0.35): <strong>{String(tm.f1At035)}</strong>
                      </span>
                      <span className="rounded-md bg-[#FAF8F5] border border-[#EAE6E1] px-2 py-1 dark:bg-[#131A26] dark:border-[#1E293B]">
                        Test n={String(tm.testCount)}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="rounded-md bg-[#FAF8F5] border border-[#EAE6E1] px-2 py-1 dark:bg-[#131A26] dark:border-[#1E293B]">
                        Test RMSE: <strong>{String(tm.rmse)}</strong>
                      </span>
                      <span className="rounded-md bg-[#FAF8F5] border border-[#EAE6E1] px-2 py-1 dark:bg-[#131A26] dark:border-[#1E293B]">
                        Test MAE: <strong>{String(tm.mae)}</strong>
                      </span>
                      <span className="rounded-md bg-[#FAF8F5] border border-[#EAE6E1] px-2 py-1 dark:bg-[#131A26] dark:border-[#1E293B]">
                        Test R²: <strong>{String(tm.r2)}</strong>
                      </span>
                      <span className="rounded-md bg-[#FAF8F5] border border-[#EAE6E1] px-2 py-1 dark:bg-[#131A26] dark:border-[#1E293B]">
                        Test n={String(tm.testCount)}
                      </span>
                    </>
                  )}
                </div>

                <p className="mt-2 flex items-start gap-1.5 text-[11px] text-zinc-500 dark:text-slate-400">
                  <ShieldCheck className="h-3.5 w-3.5 text-orange-600 dark:text-orange-400 shrink-0 mt-0.5" />
                  <span>{rep.cleaningNotes}</span>
                </p>
                {rep.diagnosticNote && (
                  <p className="mt-1 flex items-start gap-1.5 text-[11px] text-amber-700 dark:text-amber-300">
                    <Database className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                    <span>{rep.diagnosticNote}</span>
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

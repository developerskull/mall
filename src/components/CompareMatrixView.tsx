import { useState } from 'react';
import { Minus, Plus, Zap } from 'lucide-react';
import { PLATFORMS, STORE_ATLAS_BENCHMARKS } from '../data/mockCatalog';
import { ProductMarketSnapshot } from '../services/priceEngine';
import { AnimatedNumber } from './AnimatedNumber';
import { CategoryBadge } from './CategoryBadge';

interface CompareMatrixViewProps {
  snapshots: ProductMarketSnapshot[];
  basketQuantities: Record<string, number>;
  onUpdateQty: (itemId: string, delta: number) => void;
}

const PAGE_SIZE = 30;

export function CompareMatrixView({
  snapshots,
  basketQuantities,
  onUpdateQty,
}: CompareMatrixViewProps) {
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);
  const shown = snapshots.slice(0, visibleLimit);
  const remaining = Math.max(0, snapshots.length - shown.length);

  return (
    <div className="rounded-2xl border border-[#EAE6E1] bg-white overflow-hidden dark:border-[#1E293B] dark:bg-[#131A26]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAE6E1] px-4 py-3 dark:border-[#1E293B]">
        <div>
          <h2 className="text-sm font-bold text-zinc-900 dark:text-white">
            5-Platform Price &amp; ETA Matrix
          </h2>
          <p className="text-[11px] text-zinc-500 dark:text-slate-400">
            Orange highlights lowest quote • Lightning marks fastest ETA • Grounded in Zepto,
            Blinkit, BigBasket/JioMart EDA &amp; Store Atlas
          </p>
        </div>
        <span className="tabular-nums rounded-lg border border-orange-200 bg-orange-50 px-2.5 py-1 text-[11px] font-bold text-orange-700 dark:border-orange-500/30 dark:bg-orange-500/15 dark:text-orange-300">
          {shown.length} / {snapshots.length.toLocaleString('en-IN')} SKUs
        </span>
      </div>

      {/* Store Atlas 5-Platform Telemetry Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 border-b border-[#EAE6E1] bg-[#FAF8F5] px-4 py-2.5 dark:border-[#1E293B] dark:bg-[#0E141F]">
        {PLATFORMS.map((p) => {
          const atlas = STORE_ATLAS_BENCHMARKS.platforms[p.id];
          return (
            <div
              key={p.id}
              className="relative rounded-xl border border-[#EAE6E1] bg-white px-2.5 py-2 dark:border-[#1E293B] dark:bg-[#131A26]"
            >
              <span
                className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full"
                style={{ backgroundColor: p.color }}
              />
              <div className="flex items-center justify-between gap-1 pl-1">
                <span className="text-[11px] font-bold text-zinc-800 dark:text-slate-100 truncate">
                  {p.name.replace('Swiggy ', '').replace('BigBasket ', '')}
                </span>
                <span className="tabular-nums text-[10px] font-bold text-orange-600 dark:text-orange-400">
                  {atlas.avgDiscountPct}% off
                </span>
              </div>
              <div className="mt-0.5 flex items-center justify-between gap-1 pl-1 text-[10px] text-zinc-500 dark:text-slate-400 tabular-nums">
                <span>{atlas.soldBelowMrpPct}% &lt;MRP</span>
                <span>{atlas.hoursLabel}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="overflow-x-auto terminal-scroll">
        <table className="w-full min-w-[620px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#EAE6E1] bg-[#FAF8F5] text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:border-[#1E293B] dark:bg-[#0E141F] dark:text-slate-400">
              <th className="sticky left-0 z-10 bg-[#FAF8F5] px-2.5 sm:px-4 py-2.5 dark:bg-[#0E141F]">
                Item
              </th>
              {PLATFORMS.map((p) => (
                <th key={p.id} className="px-2.5 sm:px-3 py-2.5 text-center" title={p.dataProvenance}>
                  <div className="inline-flex items-center gap-1.5">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: p.color }}
                    />
                    <span>{p.name.replace('Swiggy ', '').replace('BigBasket ', '')}</span>
                  </div>
                </th>
              ))}
              <th className="px-2.5 sm:px-3 py-2.5 text-right">Basket</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAE6E1] dark:divide-[#1E293B]">
            {shown.map((snap) => {
              const qty = basketQuantities[snap.item.id] ?? 0;
              return (
                <tr
                  key={snap.item.id}
                  className="hover:bg-[#FAF8F5] dark:hover:bg-[#0E141F]/60 transition-colors"
                >
                  <td className="sticky left-0 z-10 bg-white px-2.5 sm:px-4 py-2.5 dark:bg-[#131A26]">
                    <div className="flex items-center gap-2.5 max-w-[138px] sm:max-w-[230px]">
                      <div className="hidden sm:block shrink-0">
                        <CategoryBadge item={snap.item} category={snap.item.category} size="sm" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-zinc-900 dark:text-white truncate">
                          {snap.item.name}
                        </div>
                        <div className="text-[10px] text-zinc-500 dark:text-slate-400 tabular-nums truncate">
                          {snap.item.brand} • {snap.item.packSize} • MRP ₹{snap.item.mrp}
                        </div>
                      </div>
                    </div>
                  </td>

                  {snap.orderedQuotes.map((q) => (
                    <td key={q.platformId} className="px-2.5 py-2.5 text-center">
                      {q.inStock ? (
                        <div
                          className={`inline-flex flex-col items-center rounded-xl px-2.5 py-1 border ${
                            q.isCheapest
                              ? 'border-orange-300 bg-orange-50/85 dark:border-orange-500/40 dark:bg-orange-500/12'
                              : 'border-transparent'
                          }`}
                        >
                          <span
                            className={`tabular-nums text-xs font-extrabold ${
                              q.isCheapest
                                ? 'text-orange-700 dark:text-orange-300'
                                : 'text-zinc-900 dark:text-slate-100'
                            }`}
                          >
                            <AnimatedNumber value={q.price} prefix="₹" />
                          </span>
                          <span
                            className={`tabular-nums inline-flex items-center gap-0.5 text-[10px] ${
                              q.isFastest
                                ? 'font-bold text-orange-600 dark:text-orange-400'
                                : 'text-zinc-500 dark:text-slate-400'
                            }`}
                          >
                            {q.isFastest && <Zap className="h-2.5 w-2.5" />}
                            {q.etaMins}m
                          </span>
                        </div>
                      ) : (
                        <span className="inline-block rounded-md bg-rose-100 px-2 py-1 text-[10px] font-bold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
                          OOS
                        </span>
                      )}
                    </td>
                  ))}

                  <td className="px-3 py-2.5 text-right">
                    {qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => onUpdateQty(snap.item.id, 1)}
                        className="inline-flex items-center gap-1 rounded-lg border border-orange-300 bg-white px-2.5 py-1 text-xs font-bold text-orange-600 hover:border-orange-600 hover:bg-orange-600 hover:text-white active:scale-95 transition dark:border-orange-500/40 dark:bg-[#1A2333] dark:text-orange-400 dark:hover:bg-orange-500 dark:hover:text-white"
                      >
                        <Plus className="h-3 w-3" />
                        Add
                      </button>
                    ) : (
                      <div className="inline-flex items-center gap-1 rounded-lg border border-orange-300 bg-orange-50 p-0.5 dark:border-orange-500/40 dark:bg-orange-500/15">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(snap.item.id, -1)}
                          className="flex h-6 w-6 items-center justify-center rounded text-orange-700 dark:text-orange-200"
                          aria-label={`Decrease ${snap.item.name}`}
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="tabular-nums w-4 text-center text-xs font-bold text-orange-900 dark:text-orange-100">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(snap.item.id, 1)}
                          className="flex h-6 w-6 items-center justify-center rounded bg-orange-600 text-white dark:bg-orange-500"
                          aria-label={`Increase ${snap.item.name}`}
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {remaining > 0 && (
        <div className="border-t border-[#EAE6E1] bg-[#FAF8F5] px-4 py-3 text-center dark:border-[#1E293B] dark:bg-[#0E141F]">
          <button
            type="button"
            onClick={() => setVisibleLimit((prev) => prev + PAGE_SIZE)}
            className="rounded-xl border border-orange-300 bg-white px-4 py-2 text-xs font-bold text-orange-600 hover:border-orange-600 hover:bg-orange-600 hover:text-white active:scale-95 transition dark:border-orange-500/40 dark:bg-[#1A2333] dark:text-orange-400 dark:hover:bg-orange-500 dark:hover:text-white tabular-nums"
          >
            Load {Math.min(PAGE_SIZE, remaining)} more SKUs ({remaining.toLocaleString('en-IN')}{' '}
            remaining)
          </button>
        </div>
      )}
    </div>
  );
}

import { Bell, BellRing, CheckCircle2, Minus, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { MOCK_CATALOG } from '../data/mockCatalog';
import { ProductMarketSnapshot } from '../services/priceEngine';
import { AnimatedNumber } from './AnimatedNumber';
import { CategoryBadge } from './CategoryBadge';

interface AlertsViewProps {
  snapshots: Record<string, ProductMarketSnapshot>;
  priceAlerts: Record<string, number>;
  onToggleAlert: (itemId: string, suggestedTarget: number) => void;
  onUpdateAlertTarget: (itemId: string, nextTarget: number) => void;
  onRefreshPrices: () => void;
  isRefreshing: boolean;
}

export function AlertsView({
  snapshots,
  priceAlerts,
  onToggleAlert,
  onUpdateAlertTarget,
  onRefreshPrices,
  isRefreshing,
}: AlertsViewProps) {
  const armedEntries = MOCK_CATALOG.filter((item) => priceAlerts[item.id] !== undefined);
  const suggestedItems = MOCK_CATALOG.filter((item) => priceAlerts[item.id] === undefined)
    .map((item) => snapshots[item.id])
    .filter(Boolean)
    .sort((a, b) => b.maxSavingsAcrossApps - a.maxSavingsAcrossApps)
    .slice(0, 6);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EAE6E1] bg-white p-4 dark:border-[#1E293B] dark:bg-[#131A26]">
        <div>
          <h2 className="text-sm font-bold text-zinc-900 dark:text-white">
            Price Drop Alerts ({armedEntries.length})
          </h2>
          <p className="text-xs text-zinc-500 dark:text-slate-400">
            Saved locally in your browser. Refresh prices to check live drops against your targets.
          </p>
        </div>
        <button
          type="button"
          onClick={onRefreshPrices}
          disabled={isRefreshing}
          className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-3 py-2 text-xs font-bold text-white hover:bg-orange-700 active:scale-95 transition dark:bg-orange-500 dark:hover:bg-orange-400"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          Simulate Market Tick
        </button>
      </div>

      {armedEntries.length === 0 ? (
        <div className="rounded-2xl border border-[#EAE6E1] bg-white p-8 text-center dark:border-[#1E293B] dark:bg-[#131A26]">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl border border-orange-200 bg-orange-50 text-orange-600 dark:border-orange-500/30 dark:bg-orange-500/15 dark:text-orange-400">
            <Bell className="h-5 w-5" />
          </div>
          <h3 className="mt-3 text-sm font-bold text-zinc-900 dark:text-white">
            No active price alerts yet
          </h3>
          <p className="mt-1 text-xs text-zinc-500 dark:text-slate-400">
            Tap the bell icon on any item or pick one of the high-spread essentials below.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {armedEntries.map((item) => {
            const snap = snapshots[item.id];
            const best = snap?.cheapestQuote;
            const target = priceAlerts[item.id];
            const isTriggered = best !== null && best !== undefined && best.price <= target;

            return (
              <div
                key={item.id}
                className={`rounded-2xl border p-4 transition-colors ${
                  isTriggered
                    ? 'border-emerald-300 bg-emerald-50/50 dark:border-emerald-500/40 dark:bg-[#152230]'
                    : 'border-[#EAE6E1] bg-white dark:border-[#1E293B] dark:bg-[#131A26]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CategoryBadge item={item} category={item.category} size="md" />
                    <div className="min-w-0">
                      <h3 className="text-xs font-bold text-zinc-900 dark:text-white truncate">
                        {item.name}
                      </h3>
                      <p className="text-[11px] text-zinc-500 dark:text-slate-400">
                        {item.packSize} • MRP ₹{item.mrp}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleAlert(item.id, target)}
                    className="rounded-lg border border-[#EAE6E1] p-1.5 text-zinc-400 hover:border-rose-300 hover:text-rose-600 dark:border-[#243044] dark:hover:border-rose-500/40 dark:hover:text-rose-400"
                    aria-label={`Remove alert for ${item.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-[#EAE6E1] bg-[#FAF8F5] px-3 py-2.5 dark:border-[#1E293B] dark:bg-[#0E141F]">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-slate-400">
                      Current Lowest
                    </span>
                    <div className="mt-0.5 flex items-center gap-1.5">
                      {best ? (
                        <>
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: best.platform.color }}
                          />
                          <span className="tabular-nums text-sm font-extrabold text-zinc-900 dark:text-white">
                            <AnimatedNumber value={best.price} prefix="₹" />
                          </span>
                          <span className="text-[11px] text-zinc-500 dark:text-slate-400">
                            on {best.platform.shortName}
                          </span>
                        </>
                      ) : (
                        <span className="text-xs text-rose-600 dark:text-rose-400">OOS</span>
                      )}
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-slate-400">
                      Target Price
                    </span>
                    <div className="mt-0.5 flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onUpdateAlertTarget(item.id, Math.max(5, target - 1))}
                        className="flex h-6 w-6 items-center justify-center rounded-md border border-[#EAE6E1] bg-white text-zinc-600 hover:bg-orange-50 dark:border-[#243044] dark:bg-[#161F2E] dark:text-slate-300"
                        aria-label="Decrease target price"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="tabular-nums w-11 text-center text-sm font-extrabold text-orange-600 dark:text-orange-400">
                        ₹{target}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateAlertTarget(item.id, Math.min(item.mrp, target + 1))}
                        className="flex h-6 w-6 items-center justify-center rounded-md border border-[#EAE6E1] bg-white text-zinc-600 hover:bg-orange-50 dark:border-[#243044] dark:bg-[#161F2E] dark:text-slate-300"
                        aria-label="Increase target price"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="mt-2.5 flex items-center justify-between text-[11px]">
                  {isTriggered ? (
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Target hit! Best price is ≤ ₹{target}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-zinc-500 dark:text-slate-400 tabular-nums">
                      <BellRing className="h-3 w-3 text-orange-600 dark:text-orange-400" />
                      Waiting for ₹{best ? best.price - target : 0} drop
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* High-spread suggestions */}
      {suggestedItems.length > 0 && (
        <div className="rounded-2xl border border-[#EAE6E1] bg-white p-4 dark:border-[#1E293B] dark:bg-[#131A26]">
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-slate-400">
            High Price-Spread Picks to Watch
          </h3>
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 desk:grid-cols-3 gap-2.5">
            {suggestedItems.map((snap) => {
              const target = Math.max(
                10,
                (snap.cheapestQuote?.price ?? snap.item.basePrice) -
                  (snap.item.basePrice >= 100 ? 5 : 2)
              );
              return (
                <button
                  key={snap.item.id}
                  type="button"
                  onClick={() => onToggleAlert(snap.item.id, target)}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[#EAE6E1] bg-[#FAF8F5] p-2.5 text-left hover:border-orange-300 active:scale-[0.98] transition dark:border-[#1E293B] dark:bg-[#0E141F] dark:hover:border-orange-500/40"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-zinc-900 dark:text-white truncate">
                      {snap.item.name}
                    </p>
                    <p className="text-[11px] text-zinc-500 dark:text-slate-400 tabular-nums">
                      Low ₹{snap.cheapestQuote?.price ?? snap.item.basePrice} • Spread ₹
                      {snap.maxSavingsAcrossApps}
                    </p>
                  </div>
                  <span className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-orange-200 bg-orange-50 px-2 py-1 text-[10px] font-bold text-orange-700 dark:border-orange-500/30 dark:bg-orange-500/15 dark:text-orange-300">
                    <Bell className="h-3 w-3" />
                    ≤ ₹{target}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

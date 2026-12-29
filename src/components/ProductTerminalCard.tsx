import { useState } from 'react';
import {
  Bell,
  BellRing,
  ChevronDown,
  ChevronUp,
  Clock,
  Minus,
  Plus,
  Zap,
} from 'lucide-react';
import { ProductMarketSnapshot, SortMode } from '../services/priceEngine';
import { AnimatedNumber } from './AnimatedNumber';
import { CategoryBadge } from './CategoryBadge';
import { InlinePriceBar } from './InlinePriceBar';

interface ProductTerminalCardProps {
  snapshot: ProductMarketSnapshot;
  sortMode: SortMode;
  basketQty: number;
  alertTargetPrice: number | null;
  onUpdateQty: (itemId: string, delta: number) => void;
  onToggleAlert: (itemId: string, suggestedTarget: number) => void;
}

export function ProductTerminalCard({
  snapshot,
  sortMode,
  basketQty,
  alertTargetPrice,
  onUpdateQty,
  onToggleAlert,
}: ProductTerminalCardProps) {
  const [expanded, setExpanded] = useState(false);

  const { item, cheapestQuote, fastestQuote, bestValueQuote, maxSavingsAcrossApps, inStockCount } =
    snapshot;

  const focusQuote =
    sortMode === 'fastest'
      ? (fastestQuote ?? cheapestQuote)
      : sortMode === 'best-value'
        ? (bestValueQuote ?? cheapestQuote)
        : cheapestQuote;

  const suggestedTarget = Math.max(
    10,
    (cheapestQuote?.price ?? item.basePrice) - (item.basePrice >= 100 ? 5 : 2)
  );
  const isAlertArmed = alertTargetPrice !== null;
  const isAlertTriggered =
    isAlertArmed && cheapestQuote !== null && cheapestQuote.price <= alertTargetPrice;

  const accentColor = focusQuote?.platform.color ?? '#EA580C';

  const renderStepper = (fullWidth = false) =>
    basketQty === 0 ? (
      <button
        type="button"
        onClick={() => onUpdateQty(item.id, 1)}
        className={`inline-flex items-center justify-center gap-1 rounded-xl border border-orange-300 bg-white font-bold text-orange-600 hover:border-orange-600 hover:bg-orange-600 hover:text-white active:scale-95 transition dark:border-orange-500/40 dark:bg-[#1A2333] dark:text-orange-400 dark:hover:border-orange-500 dark:hover:bg-orange-500 dark:hover:text-white ${
          fullWidth ? 'px-2.5 py-1.5 text-xs w-full' : 'px-3 py-1.5 text-xs'
        }`}
      >
        <Plus className="h-3.5 w-3.5" strokeWidth={2.4} />
        Add
      </button>
    ) : (
      <div
        className={`inline-flex items-center justify-between rounded-xl border border-orange-300 bg-orange-50 p-0.5 dark:border-orange-500/45 dark:bg-orange-500/15 ${
          fullWidth ? 'w-full' : ''
        }`}
      >
        <button
          type="button"
          onClick={() => onUpdateQty(item.id, -1)}
          className="flex h-7 w-7 items-center justify-center rounded-lg text-orange-700 hover:bg-orange-200/60 active:scale-90 transition dark:text-orange-200 dark:hover:bg-orange-500/25"
          aria-label={`Decrease ${item.name} quantity`}
        >
          <Minus className="h-3.5 w-3.5" strokeWidth={2.5} />
        </button>
        <span className="tabular-nums px-1.5 text-xs font-extrabold text-orange-900 dark:text-orange-200">
          {basketQty}
        </span>
        <button
          type="button"
          onClick={() => onUpdateQty(item.id, 1)}
          className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange-600 text-white hover:bg-orange-700 active:scale-90 transition dark:bg-orange-500 dark:text-white dark:hover:bg-orange-400"
          aria-label={`Increase ${item.name} quantity`}
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
        </button>
      </div>
    );

  const renderAlertButton = () => (
    <button
      type="button"
      onClick={() => onToggleAlert(item.id, suggestedTarget)}
      title={
        isAlertArmed
          ? `Price drop alert set at ₹${alertTargetPrice} (tap to remove)`
          : `Set price drop alert (target ₹${suggestedTarget})`
      }
      className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition active:scale-90 ${
        isAlertTriggered
          ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/45 dark:bg-emerald-500/15 dark:text-emerald-300'
          : isAlertArmed
            ? 'border-orange-300 bg-orange-50 text-orange-600 dark:border-orange-500/45 dark:bg-orange-500/15 dark:text-orange-300'
            : 'border-[#EAE6E1] bg-white text-zinc-400 hover:border-orange-300 hover:text-orange-600 dark:border-[#243044] dark:bg-[#161F2E] dark:text-slate-400 dark:hover:text-orange-400'
      }`}
      aria-label={isAlertArmed ? `Remove price alert for ${item.name}` : `Set price alert for ${item.name}`}
    >
      {isAlertArmed ? <BellRing className="h-3.5 w-3.5" /> : <Bell className="h-3.5 w-3.5" />}
      {isAlertTriggered && (
        <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#131A26]" />
      )}
    </button>
  );

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-[#EAE6E1] bg-white transition-all duration-150 desk:hover:-translate-y-0.5 desk:hover:border-orange-300/80 dark:border-[#1E293B] dark:bg-[#131A26] dark:desk:hover:border-orange-500/35">
      {/* Winning platform colored left accent bar */}
      <span
        className="absolute left-0 top-3 bottom-3 w-[3px] rounded-r-full transition-colors"
        style={{ backgroundColor: accentColor }}
        aria-hidden="true"
      />

      {/* MOBILE (< 768px) & TABLET (768px - 1024px) LAYOUT */}
      <div className="desk:hidden p-3.5 pl-4">
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex items-start gap-2.5 min-w-0">
            <CategoryBadge item={item} category={item.category} size="md" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 dark:text-slate-400">
                  {item.brand}
                </span>
                <span className="text-zinc-300 dark:text-slate-600">•</span>
                <span className="text-[11px] font-medium text-zinc-500 dark:text-slate-400">
                  {item.packSize}
                </span>
              </div>
              <h3 className="mt-0.5 text-sm font-bold leading-snug text-zinc-900 dark:text-slate-50 truncate">
                {item.name}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">{renderAlertButton()}</div>
        </div>

        {/* Winning Price & ETA Strip */}
        <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-[#EAE6E1] bg-[#FAF8F5] px-3 py-2 dark:border-[#1E293B] dark:bg-[#0E141F]">
          {focusQuote ? (
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <div className="flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: focusQuote.platform.color }}
                />
                <span className="text-xs font-bold text-zinc-800 dark:text-slate-100">
                  {focusQuote.platform.name}
                </span>
              </div>

              <div className="flex items-baseline gap-1.5">
                <span className="tabular-nums text-base font-extrabold text-zinc-950 dark:text-white">
                  <AnimatedNumber value={focusQuote.price} prefix="₹" />
                </span>
                {focusQuote.mrp > focusQuote.price && (
                  <span className="tabular-nums text-[11px] text-zinc-400 line-through dark:text-slate-500">
                    ₹{focusQuote.mrp}
                  </span>
                )}
              </div>

              <span className="inline-flex items-center gap-0.5 rounded-md bg-orange-100 px-1.5 py-0.5 text-[11px] font-semibold text-orange-700 dark:bg-orange-500/15 dark:text-orange-300 tabular-nums">
                {focusQuote.isFastest ? (
                  <Zap className="h-2.5 w-2.5" />
                ) : (
                  <Clock className="h-2.5 w-2.5" />
                )}
                <AnimatedNumber value={focusQuote.etaMins} suffix="m" />
              </span>
            </div>
          ) : (
            <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">
              Out of stock nearby
            </span>
          )}

          <div className="flex flex-col items-end gap-1 shrink-0">
            {maxSavingsAcrossApps > 0 && (
              <span className="rounded-md bg-emerald-50 border border-emerald-200/80 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-300 tabular-nums">
                Save ₹{maxSavingsAcrossApps}
              </span>
            )}
            <span className="rounded-md bg-orange-50 border border-orange-200/70 px-1.5 py-0.5 text-[9.5px] font-semibold text-orange-700 dark:border-orange-500/25 dark:bg-orange-500/10 dark:text-orange-300 tabular-nums">
              ML ~{snapshot.mlPredictedDiscountPct}% disc
            </span>
          </div>
        </div>

        {/* Tablet (md to <desk) inline spark bar */}
        <div className="hidden md:block mt-3">
          <InlinePriceBar snapshot={snapshot} sortMode={sortMode} variant="spark" />
        </div>

        {/* Action Row: Accordion Trigger + Stepper */}
        <div className="mt-3 flex items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#EAE6E1] bg-white px-2.5 py-1.5 text-xs font-semibold text-zinc-700 hover:border-orange-300 hover:bg-orange-50/40 active:scale-95 transition dark:border-[#243044] dark:bg-[#161F2E] dark:text-slate-300 dark:hover:bg-[#1C2638]"
            aria-expanded={expanded}
          >
            <div className="flex items-center -space-x-0.5">
              {snapshot.orderedQuotes.map((q) => (
                <span
                  key={q.platformId}
                  className={`h-2 w-2 rounded-full ring-1 ring-white dark:ring-[#161F2E] ${
                    !q.inStock ? 'opacity-25' : ''
                  }`}
                  style={{ backgroundColor: q.platform.color }}
                />
              ))}
            </div>
            <span>{expanded ? 'Hide 5 apps' : 'All 5 apps'}</span>
            {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>

          <div className="w-28 shrink-0 flex justify-end">{renderStepper(true)}</div>
        </div>

        {/* Expandable 5-Platform Comparison Accordion */}
        {expanded && (
          <div className="mt-3 border-t border-[#EAE6E1] pt-3 dark:border-[#1E293B] animate-subtle-pop">
            <InlinePriceBar snapshot={snapshot} sortMode={sortMode} variant="detailed" />
          </div>
        )}
      </div>

      {/* DESKTOP (> 1024px) */}
      <div className="hidden desk:flex flex-col 2xl:flex-row 2xl:items-center gap-3 px-4 py-3 pl-5">
        <div className="flex items-center justify-between gap-3 2xl:w-[230px] 2xl:shrink-0 min-w-0">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <CategoryBadge item={item} category={item.category} size="md" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-slate-400">
                <span className="truncate">{item.brand}</span>
                <span>•</span>
                <span className="shrink-0 normal-case font-medium">{item.packSize}</span>
              </div>
              <h3 className="mt-0.5 text-[13px] font-bold text-zinc-900 dark:text-slate-50 truncate">
                {item.name}
              </h3>
              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px]">
                {focusQuote && (
                  <span className="inline-flex items-center gap-1 font-bold text-zinc-800 dark:text-slate-100 tabular-nums">
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: focusQuote.platform.color }}
                    />
                    ₹{focusQuote.price}
                    {item.mrp > focusQuote.price && (
                      <span className="text-zinc-400 line-through font-normal dark:text-slate-500">
                        ₹{item.mrp}
                      </span>
                    )}
                  </span>
                )}
                {maxSavingsAcrossApps > 0 && (
                  <span className="rounded bg-emerald-50 border border-emerald-200/80 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-300 tabular-nums">
                    Save ₹{maxSavingsAcrossApps}
                  </span>
                )}
                <span className="rounded bg-orange-50 border border-orange-200/70 px-1.5 py-0.5 text-[10px] font-semibold text-orange-700 dark:border-orange-500/25 dark:bg-orange-500/10 dark:text-orange-300 tabular-nums">
                  ML ~{snapshot.mlPredictedDiscountPct}% disc
                </span>
                {snapshot.mlStockoutRiskPct >= 15 && (
                  <span className="rounded bg-amber-50 border border-amber-200/80 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:border-amber-500/25 dark:bg-amber-500/15 dark:text-amber-300 tabular-nums">
                    {snapshot.mlStockoutRiskPct}% OOS risk
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex 2xl:hidden items-center gap-2 shrink-0">
            <span className="hidden xl:inline tabular-nums text-[10px] font-medium text-zinc-500 dark:text-slate-400">
              {inStockCount}/5 stock
            </span>
            {renderAlertButton()}
            <div className="w-[88px]">{renderStepper(true)}</div>
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <InlinePriceBar snapshot={snapshot} sortMode={sortMode} variant="terminal-row" />
        </div>

        <div className="hidden 2xl:flex items-center gap-2 shrink-0 w-[126px] justify-end">
          {renderAlertButton()}
          <div className="w-[84px] flex flex-col items-end gap-1">
            {renderStepper(true)}
            <span className="tabular-nums text-[10px] font-medium text-zinc-500 dark:text-slate-400">
              {inStockCount}/5 stock
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

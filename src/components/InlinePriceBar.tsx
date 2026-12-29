import { Clock, Zap } from 'lucide-react';
import { PlatformQuote, ProductMarketSnapshot, SortMode } from '../services/priceEngine';
import { AnimatedNumber } from './AnimatedNumber';

interface InlinePriceBarProps {
  snapshot: ProductMarketSnapshot;
  sortMode: SortMode;
  variant?: 'detailed' | 'terminal-row' | 'spark';
}

function getPriceBarPct(quote: PlatformQuote, minPrice: number, maxPrice: number): number {
  if (!quote.inStock) return 0;
  if (maxPrice <= minPrice) return 44;
  const ratio = (quote.price - minPrice) / (maxPrice - minPrice);
  return Math.round(36 + ratio * 64);
}

function getEtaBarPct(quote: PlatformQuote, minEta: number, maxEta: number): number {
  if (!quote.inStock) return 0;
  if (maxEta <= minEta) return 44;
  const ratio = (quote.etaMins - minEta) / (maxEta - minEta);
  return Math.round(36 + ratio * 64);
}

export function InlinePriceBar({
  snapshot,
  sortMode,
  variant = 'detailed',
}: InlinePriceBarProps) {
  const { orderedQuotes, minPrice, maxPrice, minEta, maxEta, bestValueQuote } = snapshot;

  // Spark variant: compact 5-cell comparison strip for Tablet 2-col Bento cards
  if (variant === 'spark') {
    return (
      <div className="grid grid-cols-5 gap-1">
        {orderedQuotes.map((q) => {
          const isFocusWinner =
            q.inStock &&
            (sortMode === 'fastest'
              ? q.isFastest
              : sortMode === 'best-value'
                ? bestValueQuote?.platformId === q.platformId
                : q.isCheapest);
          const barPct =
            sortMode === 'fastest'
              ? getEtaBarPct(q, minEta, maxEta)
              : getPriceBarPct(q, minPrice, maxPrice);

          return (
            <div
              key={q.platformId}
              className={`min-w-0 overflow-hidden rounded-lg border px-1.5 py-1.5 text-center transition-colors ${
                !q.inStock
                  ? 'border-[#EAE6E1] bg-[#FAF8F5] opacity-50 dark:border-[#1E293B] dark:bg-[#0E141F]'
                  : isFocusWinner
                    ? 'border-orange-300 bg-orange-50/80 dark:border-orange-500/40 dark:bg-orange-500/12'
                    : 'border-[#EAE6E1] bg-[#FAF8F5] dark:border-[#1E293B] dark:bg-[#0E141F]'
              }`}
            >
              <div className="flex items-center justify-center gap-1">
                <span
                  className="h-1.5 w-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: q.platform.color }}
                />
                <span className="text-[10px] font-bold text-zinc-600 dark:text-slate-300">
                  {q.platform.shortName}
                </span>
              </div>

              <div className="mt-0.5 leading-tight">
                {q.inStock ? (
                  <span
                    className={`tabular-nums text-[11px] font-extrabold ${
                      isFocusWinner
                        ? 'text-orange-700 dark:text-orange-300'
                        : 'text-zinc-900 dark:text-slate-100'
                    }`}
                  >
                    ₹{q.price}
                  </span>
                ) : (
                  <span className="text-[9.5px] font-bold text-rose-600 dark:text-rose-400">
                    OOS
                  </span>
                )}
              </div>

              <div className="mt-0.5 tabular-nums text-[9.5px] font-medium text-zinc-500 dark:text-slate-400">
                {q.inStock ? `${q.etaMins}m` : '—'}
              </div>

              <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-[#1E293B]">
                {q.inStock && (
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isFocusWinner
                        ? 'bg-orange-500'
                        : 'bg-zinc-400/70 dark:bg-slate-500/75'
                    }`}
                    style={{ width: `${barPct}%` }}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // Terminal-row variant: crisp, clip-free 5-column horizontal comparison grid for Desktop
  if (variant === 'terminal-row') {
    return (
      <div className="grid grid-cols-5 gap-1.5 xl:gap-2">
        {orderedQuotes.map((q) => {
          const isWinner =
            q.inStock &&
            (sortMode === 'fastest'
              ? q.isFastest
              : sortMode === 'best-value'
                ? bestValueQuote?.platformId === q.platformId
                : q.isCheapest);
          const barWidth =
            sortMode === 'fastest'
              ? getEtaBarPct(q, minEta, maxEta)
              : getPriceBarPct(q, minPrice, maxPrice);

          return (
            <div
              key={q.platformId}
              className={`relative min-w-0 overflow-hidden flex flex-col justify-between rounded-xl border px-2 py-1.5 xl:px-2.5 xl:py-2 transition-colors ${
                !q.inStock
                  ? 'border-[#EAE6E1] bg-[#FAF8F5] opacity-50 dark:border-[#1E293B] dark:bg-[#0E141F]'
                  : isWinner
                    ? 'border-orange-300 bg-orange-50/75 dark:border-orange-500/40 dark:bg-orange-500/12'
                    : 'border-[#EAE6E1] bg-[#FAF8F5] dark:border-[#1E293B] dark:bg-[#0E141F]'
              }`}
            >
              {/* Thin colored left accent ONLY for platform identity */}
              <span
                className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full"
                style={{ backgroundColor: q.platform.color }}
              />

              <div className="flex items-center justify-between gap-1 pl-1 min-w-0">
                <span className="text-[11px] font-semibold text-zinc-600 dark:text-slate-300 truncate">
                  {q.platform.shortName}
                </span>
                {q.inStock ? (
                  isWinner ? (
                    <span className="shrink-0 rounded bg-orange-600 px-1 xl:px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white dark:bg-orange-500 dark:text-white">
                      {sortMode === 'fastest' ? 'Fast' : 'Best'}
                    </span>
                  ) : q.isFastest ? (
                    <span
                      className="shrink-0 inline-flex items-center text-orange-600 dark:text-orange-400"
                      title="Fastest ETA"
                    >
                      <Zap className="h-3 w-3" />
                    </span>
                  ) : null
                ) : (
                  <span className="shrink-0 rounded bg-rose-100 px-1 py-0.5 text-[9px] font-bold text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
                    OOS
                  </span>
                )}
              </div>

              <div className="mt-1 flex flex-wrap items-baseline justify-between gap-x-1 gap-y-0.5 pl-1 min-w-0">
                {q.inStock ? (
                  <>
                    <span
                      className={`tabular-nums text-[12px] xl:text-[13px] font-bold ${
                        q.isCheapest
                          ? 'text-orange-700 dark:text-orange-300'
                          : 'text-zinc-900 dark:text-slate-100'
                      }`}
                    >
                      <AnimatedNumber value={q.price} prefix="₹" />
                    </span>
                    <span
                      className={`tabular-nums shrink-0 text-[10px] xl:text-[11px] ${
                        q.isFastest
                          ? 'font-semibold text-orange-600 dark:text-orange-400'
                          : 'font-medium text-zinc-500 dark:text-slate-400'
                      }`}
                    >
                      {q.etaMins}m
                    </span>
                  </>
                ) : (
                  <span className="text-[11px] font-medium text-zinc-400 dark:text-slate-500 truncate">
                    Unavailable
                  </span>
                )}
              </div>

              <div className="mt-1.5 pl-1">
                <div
                  className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-[#1E293B]"
                  title={q.inStock ? `₹${q.price} • ${q.etaMins} mins` : 'Out of stock'}
                >
                  {q.inStock && (
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isWinner
                          ? 'bg-orange-500'
                          : 'bg-zinc-400/70 dark:bg-slate-500/70'
                      }`}
                      style={{ width: `${barWidth}%` }}
                    />
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // Detailed variant: clean 5-row stack inside mobile/tablet expanded accordion
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-slate-400 px-1">
        <span>Platform</span>
        <span>{sortMode === 'fastest' ? 'Delivery Speed & Price' : 'Price Spread & ETA'}</span>
      </div>
      {orderedQuotes.map((q) => {
        const isFocusWinner =
          q.inStock &&
          (sortMode === 'fastest'
            ? q.isFastest
            : sortMode === 'best-value'
              ? bestValueQuote?.platformId === q.platformId
              : q.isCheapest);
        const barWidth =
          sortMode === 'fastest'
            ? getEtaBarPct(q, minEta, maxEta)
            : getPriceBarPct(q, minPrice, maxPrice);
        const deltaFromBest = q.inStock ? q.price - minPrice : 0;
        const compactName = q.platform.name.replace('Swiggy ', '').replace('BigBasket ', '').replace(' Express', '');

        return (
          <div
            key={q.platformId}
            className={`relative flex items-center gap-2 rounded-xl border px-2.5 py-2 transition-colors ${
              !q.inStock
                ? 'border-[#EAE6E1] bg-[#FAF8F5] opacity-55 dark:border-[#1E293B] dark:bg-[#0E141F]'
                : isFocusWinner
                  ? 'border-orange-300 bg-orange-50/75 dark:border-orange-500/40 dark:bg-orange-500/12'
                  : 'border-[#EAE6E1] bg-[#FAF8F5] dark:border-[#1E293B] dark:bg-[#0E141F]'
            }`}
          >
            <span
              className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full"
              style={{ backgroundColor: q.platform.color }}
            />

            <div className="w-[84px] sm:w-[116px] shrink-0 pl-1.5">
              <div className="flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: q.platform.color }}
                />
                <span className="text-[11px] sm:text-xs font-semibold text-zinc-800 dark:text-slate-100 truncate">
                  {compactName}
                </span>
              </div>
            </div>

            <div className="flex-1 min-w-[28px]">
              {q.inStock ? (
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-[#1E293B]">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isFocusWinner
                        ? 'bg-orange-500'
                        : 'bg-zinc-400/70 dark:bg-slate-500/70'
                    }`}
                    style={{ width: `${barWidth}%` }}
                  />
                </div>
              ) : (
                <span className="inline-block text-[11px] font-medium text-rose-600 dark:text-rose-400">
                  Out of stock
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {q.inStock ? (
                <>
                  <div className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      {q.isCheapest && (
                        <span className="rounded bg-orange-600 px-1 py-0.5 text-[9px] font-bold uppercase text-white dark:bg-orange-500">
                          Low
                        </span>
                      )}
                      {!q.isCheapest && deltaFromBest > 0 && (
                        <span className="hidden sm:inline tabular-nums text-[10px] font-medium text-zinc-500 dark:text-slate-400">
                          +₹{deltaFromBest}
                        </span>
                      )}
                      <span
                        className={`tabular-nums text-xs font-bold ${
                          q.isCheapest
                            ? 'text-orange-700 dark:text-orange-300'
                            : 'text-zinc-900 dark:text-slate-100'
                        }`}
                      >
                        <AnimatedNumber value={q.price} prefix="₹" />
                      </span>
                    </div>
                  </div>
                  <div
                    className={`flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                      q.isFastest
                        ? 'bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300'
                        : 'bg-zinc-200/70 text-zinc-600 dark:bg-[#1A2333] dark:text-slate-300'
                    }`}
                  >
                    {q.isFastest ? (
                      <Zap className="h-2.5 w-2.5" />
                    ) : (
                      <Clock className="h-2.5 w-2.5" />
                    )}
                    {q.etaMins}m
                  </div>
                </>
              ) : (
                <span className="rounded-md bg-rose-100 px-2 py-0.5 text-[10px] font-semibold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
                  OOS
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

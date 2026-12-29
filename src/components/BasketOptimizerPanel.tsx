import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  CloudRain,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  TrendingDown,
  X,
} from 'lucide-react';
import {
  BASKET_PRESETS,
  MOCK_CATALOG,
  PincodePreset,
  PlatformId,
} from '../data/mockCatalog';
import { PlatformBasketBreakdown, SmartBasketSummary } from '../services/priceEngine';
import { predictOrderDiscountInr } from '../services/mlPredictor';
import { AnimatedNumber } from './AnimatedNumber';

interface BasketOptimizerPanelProps {
  summary: SmartBasketSummary;
  pincodeProfile: PincodePreset;
  basketQuantities: Record<string, number>;
  onUpdateQty: (itemId: string, delta: number) => void;
  onClearBasket: () => void;
  onApplyPreset: (items: Record<string, number>) => void;
  variant: 'sidebar' | 'drawer' | 'sheet' | 'tab';
  onClose?: () => void;
}

export function BasketOptimizerPanel({
  summary,
  pincodeProfile,
  basketQuantities,
  onUpdateQty,
  onClearBasket,
  onApplyPreset,
  variant,
  onClose,
}: BasketOptimizerPanelProps) {
  const [expandedPlatformId, setExpandedPlatformId] = useState<PlatformId | null>(null);
  const [showCartItems, setShowCartItems] = useState(true);

  const winner = summary.winner;
  const activeExpandedId = expandedPlatformId ?? winner?.platformId ?? null;

  const activeItems = MOCK_CATALOG.filter((item) => (basketQuantities[item.id] ?? 0) > 0);
  const avgUnitPrice =
    activeItems.length > 0
      ? Math.round(activeItems.reduce((sum, i) => sum + i.basePrice, 0) / activeItems.length)
      : 60;
  const mlCouponEst =
    summary.totalUnits > 0
      ? Math.round(
          predictOrderDiscountInr({
            quantity: summary.totalUnits,
            unitPrice: avgUnitPrice,
            city: pincodeProfile.city,
          })
        )
      : 0;

  const renderBreakdownDetails = (row: PlatformBasketBreakdown) => (
    <div className="mt-2.5 border-t border-[#EAE6E1] pt-2.5 text-xs space-y-1.5 dark:border-[#1E293B] animate-subtle-pop">
      {!row.isComplete && (
        <div className="mb-2 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-2 text-[11px] text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          <div className="flex items-center gap-1.5 font-bold">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            <span>
              {row.outOfStockItems.length} item{row.outOfStockItems.length > 1 ? 's' : ''} out of
              stock in {pincodeProfile.pincode}
            </span>
          </div>
          <p className="mt-0.5 text-[11px] opacity-90">
            Missing: {row.outOfStockItems.map((i) => i.name).join(', ')}
          </p>
        </div>
      )}

      <div className="flex items-center justify-between text-zinc-600 dark:text-slate-300">
        <span>
          Items Subtotal ({row.availableItemCount}/{row.totalDistinctItems})
        </span>
        <span className="tabular-nums font-semibold text-zinc-900 dark:text-slate-100">
          ₹{row.subtotal}
        </span>
      </div>

      <div className="flex items-center justify-between text-zinc-600 dark:text-slate-300">
        <span>Delivery Fee (Free ₹{row.freeDeliveryThreshold}+)</span>
        {row.deliveryFee === 0 ? (
          <span className="font-bold text-emerald-700 dark:text-emerald-400">FREE</span>
        ) : (
          <span className="tabular-nums font-semibold text-zinc-900 dark:text-slate-100">
            ₹{row.deliveryFee}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between text-zinc-600 dark:text-slate-300">
        <span>Handling Fee</span>
        <span className="tabular-nums font-semibold text-zinc-900 dark:text-slate-100">
          ₹{row.handlingFee}
        </span>
      </div>

      <div className="flex items-center justify-between text-zinc-600 dark:text-slate-300">
        <span>Small Cart Fee (&lt; ₹{row.smallCartThreshold})</span>
        {row.smallCartFee === 0 ? (
          <span className="tabular-nums text-zinc-400 dark:text-slate-500">₹0</span>
        ) : (
          <span className="tabular-nums font-semibold text-orange-700 dark:text-orange-300">
            ₹{row.smallCartFee}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between text-zinc-600 dark:text-slate-300">
        <span className="inline-flex items-center gap-1">
          Surge / Rain Fee
          {row.surgeFee > 0 && <CloudRain className="h-3 w-3 text-amber-500" />}
        </span>
        {row.surgeFee === 0 ? (
          <span className="tabular-nums text-zinc-400 dark:text-slate-500">₹0</span>
        ) : (
          <span className="tabular-nums font-semibold text-orange-700 dark:text-orange-300">
            ₹{row.surgeFee}
          </span>
        )}
      </div>

      {row.amountNeededForFreeDelivery > 0 && row.subtotal > 0 && (
        <div className="mt-1 rounded-lg border border-orange-200 bg-orange-50 px-2.5 py-1.5 text-[11px] font-medium text-orange-700 dark:border-orange-500/25 dark:bg-orange-500/10 dark:text-orange-300 tabular-nums">
          Add ₹{row.amountNeededForFreeDelivery} more for FREE delivery
        </div>
      )}

      <div className="flex items-center justify-between border-t border-dashed border-[#DFDBD4] pt-2 font-bold text-zinc-900 dark:border-[#243044] dark:text-white">
        <span>True Landed Cost</span>
        <span className="tabular-nums text-sm">₹{row.landedTotal}</span>
      </div>
    </div>
  );

  return (
    <div
      className={`flex flex-col h-full ${
        variant === 'sidebar' || variant === 'tab'
          ? 'rounded-2xl border border-[#EAE6E1] bg-white dark:border-[#1E293B] dark:bg-[#131A26]'
          : 'bg-white dark:bg-[#131A26] h-full'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-[#EAE6E1] px-4 py-3.5 dark:border-[#1E293B] shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-orange-200 bg-orange-50 text-orange-600 dark:border-orange-500/30 dark:bg-orange-500/15 dark:text-orange-400 shrink-0">
            <ShoppingBag className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="text-sm font-bold text-zinc-900 dark:text-white truncate">
                Smart Basket
              </h2>
              {summary.totalUnits > 0 && (
                <span className="tabular-nums rounded-full bg-orange-600 px-1.5 py-0.5 text-[10px] font-bold text-white dark:bg-orange-500">
                  {summary.totalUnits}
                </span>
              )}
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-slate-400 truncate">
              Landed cost • PIN {pincodeProfile.pincode}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {summary.totalUnits > 0 && (
            <button
              type="button"
              onClick={onClearBasket}
              className="rounded-lg border border-[#EAE6E1] p-1.5 text-zinc-400 hover:border-rose-300 hover:text-rose-600 active:scale-95 transition dark:border-[#243044] dark:hover:border-rose-500/40 dark:hover:text-rose-400"
              title="Clear basket"
              aria-label="Clear basket"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#EAE6E1] p-1.5 text-zinc-500 hover:bg-orange-50 hover:text-orange-600 active:scale-95 transition dark:border-[#243044] dark:text-slate-300 dark:hover:bg-[#1A2333]"
              aria-label="Close basket drawer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto terminal-scroll p-3 xl:p-4 space-y-4">
        {summary.totalUnits === 0 || !winner ? (
          <div className="py-5 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl border border-orange-200 bg-orange-50 text-orange-600 dark:border-orange-500/30 dark:bg-orange-500/15 dark:text-orange-400">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <h3 className="mt-3 text-sm font-bold text-zinc-900 dark:text-white">
              Your Smart Basket is empty
            </h3>
            <p className="mt-1 text-xs text-zinc-500 dark:text-slate-400">
              Add items to compare total landed cost (delivery, handling, small-cart &amp; surge
              fees) across all 5 apps.
            </p>

            <div className="mt-5 space-y-2 text-left">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-slate-400">
                <Sparkles className="h-3 w-3 text-orange-600 dark:text-orange-400" />
                Quick Basket Presets
              </div>
              {BASKET_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onApplyPreset(preset.items)}
                  className="w-full rounded-xl border border-[#EAE6E1] bg-[#FAF8F5] p-2.5 text-left hover:border-orange-300 hover:bg-orange-50/50 active:scale-[0.98] transition dark:border-[#1E293B] dark:bg-[#0E141F] dark:hover:border-orange-500/40"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-900 dark:text-white">
                      {preset.label}
                    </span>
                    <span className="text-[11px] font-semibold text-orange-600 dark:text-orange-400">
                      Load →
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-slate-400">
                    {preset.subtitle}
                  </p>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* Winning Platform Banner — crisp Orange & White */}
            <div className="relative overflow-hidden rounded-xl border border-orange-300 bg-orange-50/65 p-3.5 dark:border-orange-500/35 dark:bg-orange-500/10">
              <span
                className="absolute left-0 top-3 bottom-3 w-[3px] rounded-r-full"
                style={{ backgroundColor: winner.platform.color }}
              />
              <div className="flex items-start justify-between gap-2 pl-1.5">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-orange-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white dark:bg-orange-500">
                    <CheckCircle2 className="h-3 w-3" />
                    {winner.isComplete ? 'Winning Platform' : 'Best Available'}
                  </span>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: winner.platform.color }}
                    />
                    <span className="text-base font-extrabold text-zinc-950 dark:text-white">
                      {winner.platform.name}
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-zinc-600 dark:text-slate-300 tabular-nums">
                    <Clock className="h-3 w-3 text-orange-600 dark:text-orange-400" />
                    <span>~{winner.estimatedEtaMins} mins</span>
                    <span>•</span>
                    <span>
                      {winner.availableItemCount}/{winner.totalDistinctItems} items
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-slate-400">
                    Landed
                  </span>
                  <div className="tabular-nums text-xl font-extrabold text-zinc-950 dark:text-white">
                    <AnimatedNumber value={winner.landedTotal} prefix="₹" />
                  </div>
                </div>
              </div>

              {(summary.savingsVsSecond > 0 || summary.savingsVsMostExpensive > 0) && (
                <div className="mt-3 flex flex-wrap gap-1.5 pl-1.5">
                  {summary.savingsVsSecond > 0 && summary.runnerUp && (
                    <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-white px-2 py-1 text-[11px] font-bold text-emerald-700 dark:border-emerald-500/30 dark:bg-[#0E141F] dark:text-emerald-300 tabular-nums">
                      <TrendingDown className="h-3 w-3" />
                      Save ₹{summary.savingsVsSecond} vs {summary.runnerUp.platform.shortName}
                    </span>
                  )}
                  {summary.savingsVsMostExpensive > summary.savingsVsSecond &&
                    summary.mostExpensiveCompleteOrAny && (
                      <span className="inline-flex items-center gap-1 rounded-lg border border-[#EAE6E1] bg-white px-2 py-1 text-[11px] font-semibold text-zinc-700 dark:border-[#243044] dark:bg-[#0E141F] dark:text-slate-200 tabular-nums">
                        ₹{summary.savingsVsMostExpensive} cheaper than{' '}
                        {summary.mostExpensiveCompleteOrAny.platform.shortName}
                      </span>
                    )}
                </div>
              )}

              {mlCouponEst > 0 && (
                <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-orange-200/80 bg-white/90 px-2.5 py-1.5 text-[11px] dark:border-orange-500/25 dark:bg-[#0E141F]">
                  <span className="font-medium text-zinc-600 dark:text-slate-300">
                    ML Order Coupon Est.
                  </span>
                  <span className="tabular-nums font-bold text-orange-700 dark:text-orange-300">
                    ~₹{mlCouponEst}
                  </span>
                </div>
              )}

              {summary.hasAnyOutOfStockWarning && (
                <div className="mt-2.5 flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold text-amber-800 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300 pl-2">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    Out-of-stock items flagged below; incomplete carts ranked lower.
                  </span>
                </div>
              )}
            </div>

            {/* 5-Platform Live Rankings */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-slate-400">
                  5-Platform Ranking
                </span>
                <span className="text-[11px] text-zinc-500 dark:text-slate-400">
                  Tap for fee breakup
                </span>
              </div>

              <div className="space-y-2">
                {summary.rankings.map((row, idx) => {
                  const isExpanded = activeExpandedId === row.platformId;
                  const diffFromWinner = row.landedTotal - winner.landedTotal;
                  const isFirst = idx === 0;

                  return (
                    <div
                      key={row.platformId}
                      className={`relative rounded-xl border p-3 transition-colors ${
                        !row.isComplete
                          ? 'border-rose-200 bg-rose-50/40 dark:border-rose-500/25 dark:bg-rose-500/5'
                          : isFirst
                            ? 'border-orange-300 bg-white dark:border-orange-500/40 dark:bg-[#172130]'
                            : 'border-[#EAE6E1] bg-[#FAF8F5] dark:border-[#1E293B] dark:bg-[#0E141F]'
                      }`}
                    >
                      <span
                        className="absolute left-0 top-2.5 bottom-2.5 w-[3px] rounded-r-full"
                        style={{ backgroundColor: row.platform.color }}
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedPlatformId((prev) =>
                            prev === row.platformId ? null : row.platformId
                          )
                        }
                        className="flex w-full items-center justify-between gap-2 pl-1.5 text-left"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="tabular-nums text-[10px] font-bold text-zinc-400 dark:text-slate-500">
                              #{idx + 1}
                            </span>
                            <span
                              className="h-2 w-2 rounded-full shrink-0"
                              style={{ backgroundColor: row.platform.color }}
                            />
                            <span className="text-xs font-bold text-zinc-900 dark:text-white truncate">
                              {row.platform.name}
                            </span>
                            {!row.isComplete && (
                              <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[9px] font-bold text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
                                {row.outOfStockItems.length} OOS
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-slate-400 tabular-nums">
                            <span>{row.estimatedEtaMins}m ETA</span>
                            <span>•</span>
                            <span>
                              Sub ₹{row.subtotal} + Fees ₹{row.landedTotal - row.subtotal}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <div className="text-right">
                            <div className="tabular-nums text-sm font-extrabold text-zinc-900 dark:text-white">
                              <AnimatedNumber value={row.landedTotal} prefix="₹" />
                            </div>
                            {isFirst ? (
                              <span className="text-[10px] font-bold text-orange-600 dark:text-orange-400">
                                Best Total
                              </span>
                            ) : row.isComplete && diffFromWinner > 0 ? (
                              <span className="tabular-nums text-[10px] font-semibold text-zinc-500 dark:text-slate-400">
                                +₹{diffFromWinner}
                              </span>
                            ) : !row.isComplete ? (
                              <span className="text-[10px] font-semibold text-rose-600 dark:text-rose-400">
                                Incomplete
                              </span>
                            ) : null}
                          </div>
                          {isExpanded ? (
                            <ChevronUp className="h-3.5 w-3.5 text-zinc-400" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5 text-zinc-400" />
                          )}
                        </div>
                      </button>

                      {isExpanded && renderBreakdownDetails(row)}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Active Basket Items */}
            <div className="border-t border-[#EAE6E1] pt-3 dark:border-[#1E293B]">
              <button
                type="button"
                onClick={() => setShowCartItems((prev) => !prev)}
                className="flex w-full items-center justify-between text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-slate-400"
              >
                <span>Items in Basket ({activeItems.length})</span>
                {showCartItems ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </button>

              {showCartItems && (
                <div className="mt-2 space-y-1.5">
                  {activeItems.map((item) => {
                    const qty = basketQuantities[item.id] ?? 0;
                    const winnerLine = winner.lineDetails.find((l) => l.item.id === item.id);

                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[#EAE6E1] bg-[#FAF8F5] px-2.5 py-2 dark:border-[#1E293B] dark:bg-[#0E141F]"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-zinc-800 dark:text-slate-100 truncate">
                            {item.name}
                          </p>
                          <p className="text-[10px] text-zinc-500 dark:text-slate-400 tabular-nums">
                            {item.packSize} •{' '}
                            {winnerLine?.inStock
                              ? `₹${winnerLine.unitPrice} on ${winner.platform.shortName}`
                              : `OOS on ${winner.platform.shortName}`}
                          </p>
                        </div>

                        <div className="flex items-center gap-1 rounded-lg border border-orange-200 bg-white p-0.5 dark:border-orange-500/30 dark:bg-[#161F2E] shrink-0">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, -1)}
                            className="flex h-6 w-6 items-center justify-center rounded-md text-orange-700 hover:bg-orange-50 active:scale-90 dark:text-orange-300 dark:hover:bg-orange-500/20"
                            aria-label={`Remove one ${item.name}`}
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="tabular-nums w-5 text-center text-xs font-bold text-zinc-900 dark:text-white">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, 1)}
                            className="flex h-6 w-6 items-center justify-center rounded-md bg-orange-600 text-white hover:bg-orange-700 active:scale-90 dark:bg-orange-500"
                            aria-label={`Add one ${item.name}`}
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

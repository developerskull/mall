import { ArrowLeftRight, Bell, ChevronUp, Compass, ShoppingBag } from 'lucide-react';
import { SmartBasketSummary } from '../services/priceEngine';
import { AnimatedNumber } from './AnimatedNumber';
import { ActiveTab } from './BentoHeader';

interface MobileBottomNavProps {
  activeTab: ActiveTab;
  basketSummary: SmartBasketSummary;
  alertsCount: number;
  triggeredAlertsCount: number;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenBasketSheet: () => void;
}

export function MobileBottomNav({
  activeTab,
  basketSummary,
  alertsCount,
  triggeredAlertsCount,
  onSelectTab,
  onOpenBasketSheet,
}: MobileBottomNavProps) {
  const winner = basketSummary.winner;
  const showFloatingWinnerStrip =
    basketSummary.totalUnits > 0 && winner !== null && activeTab !== 'basket';

  const tabs: Array<{
    id: ActiveTab;
    label: string;
    icon: typeof Compass;
    badge?: number;
    highlightDot?: boolean;
  }> = [
    { id: 'explore', label: 'Explore', icon: Compass },
    { id: 'compare', label: 'Compare', icon: ArrowLeftRight },
    {
      id: 'basket',
      label: 'Basket',
      icon: ShoppingBag,
      badge: basketSummary.totalUnits > 0 ? basketSummary.totalUnits : undefined,
    },
    {
      id: 'alerts',
      label: 'Alerts',
      icon: Bell,
      badge: alertsCount > 0 ? alertsCount : undefined,
      highlightDot: triggeredAlertsCount > 0,
    },
  ];

  return (
    <div className="md:hidden">
      {/* Floating Winning Platform Summary Strip */}
      {showFloatingWinnerStrip && winner && (
        <div className="fixed bottom-[68px] left-3 right-3 z-30 animate-subtle-pop">
          <button
            type="button"
            onClick={onOpenBasketSheet}
            className="relative flex w-full items-center justify-between gap-3 overflow-hidden rounded-2xl border border-orange-500/30 bg-zinc-900 px-3.5 py-2.5 text-left text-white shadow-lg active:scale-[0.98] transition dark:border-orange-500/40 dark:bg-[#182130]"
          >
            <span
              className="absolute left-0 top-2 bottom-2 w-[3.5px] rounded-r-full"
              style={{ backgroundColor: winner.platform.color }}
            />
            <div className="min-w-0 pl-1.5">
              <div className="flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: winner.platform.color }}
                />
                <span className="text-xs font-extrabold truncate">
                  {winner.platform.name} wins
                </span>
                <span className="tabular-nums rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-bold">
                  {winner.estimatedEtaMins}m
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-zinc-300 tabular-nums truncate">
                {basketSummary.totalUnits} item{basketSummary.totalUnits > 1 ? 's' : ''}
                {basketSummary.savingsVsSecond > 0
                  ? ` • Save ₹${basketSummary.savingsVsSecond} vs ${basketSummary.runnerUp?.platform.shortName}`
                  : ' • Tap for landed cost breakup'}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="text-right">
                <div className="tabular-nums text-sm font-extrabold text-orange-400">
                  <AnimatedNumber value={winner.landedTotal} prefix="₹" />
                </div>
                <div className="text-[10px] text-zinc-300">Landed</div>
              </div>
              <ChevronUp className="h-4 w-4 text-zinc-300" />
            </div>
          </button>
        </div>
      )}

      {/* Fixed Bottom Navigation Bar */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#EAE6E1] bg-white/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)] dark:border-[#1E293B] dark:bg-[#131A26]/95"
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-4 px-2 py-1.5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold transition active:scale-95 ${
                  isActive
                    ? 'text-orange-600 dark:text-orange-400'
                    : 'text-zinc-500 hover:text-zinc-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <div className="relative">
                  <Icon className="h-5 w-5" strokeWidth={isActive ? 2.4 : 1.8} />
                  {tab.badge !== undefined && (
                    <span className="tabular-nums absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-600 px-1 text-[9px] font-extrabold text-white dark:bg-orange-500">
                      {tab.badge}
                    </span>
                  )}
                  {tab.highlightDot && (
                    <span className="absolute -left-1 -top-1 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#131A26]" />
                  )}
                </div>
                <span className={isActive ? 'font-bold' : ''}>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

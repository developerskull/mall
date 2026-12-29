import { useRef, useState } from 'react';
import {
  Bell,
  BrainCircuit,
  ChevronDown,
  CloudRain,
  MapPin,
  Moon,
  RefreshCw,
  Search,
  ShoppingBag,
  Sun,
  X,
} from 'lucide-react';
import { PincodePreset } from '../data/mockCatalog';
import { SmartBasketSummary } from '../services/priceEngine';

export type ActiveTab = 'explore' | 'compare' | 'basket' | 'alerts';

interface BentoHeaderProps {
  pincodeProfile: PincodePreset;
  darkMode: boolean;
  searchQuery: string;
  isRefreshing: boolean;
  lastUpdatedLabel: string;
  activeTab: ActiveTab;
  basketSummary: SmartBasketSummary;
  alertsCount: number;
  triggeredAlertsCount: number;
  onOpenPincodeModal: () => void;
  onToggleTheme: () => void;
  onSearchChange: (val: string) => void;
  onRefreshPrices: () => void;
  onOpenBasketDrawer: () => void;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenMlModal?: () => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
}

export function BentoHeader({
  pincodeProfile,
  darkMode,
  searchQuery,
  isRefreshing,
  lastUpdatedLabel,
  activeTab,
  basketSummary,
  alertsCount,
  triggeredAlertsCount,
  onOpenPincodeModal,
  onToggleTheme,
  onSearchChange,
  onRefreshPrices,
  onOpenBasketDrawer,
  onSelectTab,
  onOpenMlModal,
  searchInputRef,
}: BentoHeaderProps) {
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const mobileInputRef = useRef<HTMLInputElement | null>(null);

  const openMobileSearch = () => {
    setMobileSearchOpen(true);
    setTimeout(() => mobileInputRef.current?.focus(), 40);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#EAE6E1] bg-[#FAF8F5]/92 backdrop-blur-md dark:border-[#1E293B] dark:bg-[#0B0F17]/92">
      {/* MOBILE HEADER (< 768px) */}
      <div className="md:hidden px-3.5 py-2.5">
        <div className="flex items-center justify-between gap-2">
          {/* Location Pill */}
          <button
            type="button"
            onClick={onOpenPincodeModal}
            className="flex items-center gap-1.5 rounded-full border border-[#EAE6E1] bg-white px-2.5 py-1.5 text-left active:scale-95 transition dark:border-[#243044] dark:bg-[#131A26] min-w-0"
          >
            <MapPin className="h-3.5 w-3.5 text-orange-600 dark:text-orange-400 shrink-0" />
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-xs font-bold text-zinc-900 dark:text-white truncate">
                {pincodeProfile.city}
              </span>
              <span className="tabular-nums shrink-0 rounded bg-orange-50 px-1.5 py-0.5 text-[10px] font-bold text-orange-700 dark:bg-orange-500/15 dark:text-orange-300">
                {pincodeProfile.pincode}
              </span>
            </div>
            {pincodeProfile.hasRainSurge && (
              <CloudRain className="h-3 w-3 text-amber-500 shrink-0" />
            )}
            <ChevronDown className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
          </button>

          {/* Right Controls */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => (mobileSearchOpen ? setMobileSearchOpen(false) : openMobileSearch())}
              className={`flex h-8 w-8 items-center justify-center rounded-full border transition active:scale-90 ${
                mobileSearchOpen || searchQuery
                  ? 'border-orange-600 bg-orange-600 text-white dark:border-orange-500 dark:bg-orange-500'
                  : 'border-[#EAE6E1] bg-white text-zinc-700 dark:border-[#243044] dark:bg-[#131A26] dark:text-slate-200'
              }`}
              aria-label="Toggle search"
            >
              <Search className="h-3.5 w-3.5" />
            </button>

            {onOpenMlModal && (
              <button
                type="button"
                onClick={onOpenMlModal}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-orange-200 bg-orange-50 text-orange-700 active:scale-90 transition dark:border-orange-500/35 dark:bg-orange-500/15 dark:text-orange-300"
                aria-label="View trained ML models"
                title="ML Model Scorecard"
              >
                <BrainCircuit className="h-3.5 w-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={onRefreshPrices}
              disabled={isRefreshing}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#EAE6E1] bg-white text-zinc-700 active:scale-90 transition dark:border-[#243044] dark:bg-[#131A26] dark:text-slate-200"
              aria-label="Refresh prices"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin text-orange-600 dark:text-orange-400' : ''}`}
              />
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#EAE6E1] bg-white text-zinc-700 active:scale-90 transition dark:border-[#243044] dark:bg-[#131A26] dark:text-slate-200"
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {darkMode ? <Sun className="h-3.5 w-3.5 text-orange-400" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        {/* Expandable Mobile Search Bar */}
        {(mobileSearchOpen || searchQuery.length > 0) && (
          <div className="mt-2 relative animate-subtle-pop">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              ref={mobileInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search milk, atta, tomato, Amul..."
              className="w-full rounded-xl border border-[#DFDBD4] bg-white py-2 pl-9 pr-9 text-xs font-medium text-zinc-900 outline-none focus:border-orange-500 dark:border-[#243044] dark:bg-[#131A26] dark:text-white dark:focus:border-orange-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-zinc-400 hover:text-zinc-700"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* TABLET HEADER (768px - 1024px) */}
      <div className="hidden md:block desk:hidden px-5 py-2.5 space-y-2.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex items-center gap-2 shrink-0">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-orange-600 text-xs font-black text-white dark:bg-orange-500">
                QC
              </div>
              <span className="text-sm font-extrabold tracking-tight text-zinc-900 dark:text-white">
                QuickCompare
              </span>
            </div>

            <button
              type="button"
              onClick={onOpenPincodeModal}
              className="flex items-center gap-1.5 rounded-xl border border-[#EAE6E1] bg-white px-2.5 py-1.5 text-xs font-semibold text-zinc-800 hover:border-orange-300 active:scale-95 transition dark:border-[#243044] dark:bg-[#131A26] dark:text-slate-100 min-w-0"
            >
              <MapPin className="h-3.5 w-3.5 text-orange-600 dark:text-orange-400 shrink-0" />
              <span className="truncate">{pincodeProfile.city}</span>
              <span className="tabular-nums shrink-0 text-zinc-500 dark:text-slate-400">
                {pincodeProfile.pincode}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onOpenMlModal && (
              <button
                type="button"
                onClick={onOpenMlModal}
                className="inline-flex items-center gap-1 rounded-xl border border-orange-200 bg-orange-50 px-2.5 py-1.5 text-xs font-bold text-orange-700 hover:bg-orange-100 active:scale-95 transition dark:border-orange-500/35 dark:bg-orange-500/15 dark:text-orange-300"
                title="View trained ML models"
              >
                <BrainCircuit className="h-3.5 w-3.5" />
                <span>ML</span>
              </button>
            )}

            <button
              type="button"
              onClick={onRefreshPrices}
              disabled={isRefreshing}
              title={`Last updated ${lastUpdatedLabel}`}
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#EAE6E1] bg-white text-zinc-600 hover:text-orange-600 active:scale-95 transition dark:border-[#243044] dark:bg-[#131A26] dark:text-slate-300"
              aria-label="Refresh prices"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin text-orange-600 dark:text-orange-400' : ''}`}
              />
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#EAE6E1] bg-white text-zinc-600 hover:text-orange-600 active:scale-95 transition dark:border-[#243044] dark:bg-[#131A26] dark:text-slate-300"
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {darkMode ? <Sun className="h-3.5 w-3.5 text-orange-400" /> : <Moon className="h-3.5 w-3.5" />}
            </button>

            <button
              type="button"
              onClick={onOpenBasketDrawer}
              className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-orange-700 active:scale-95 transition dark:bg-orange-500 dark:hover:bg-orange-400"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Basket</span>
              <span className="tabular-nums rounded-md bg-white/20 px-1.5 py-0.5 text-[10px]">
                {basketSummary.totalUnits}
                {basketSummary.winner ? ` • ₹${basketSummary.winner.landedTotal}` : ''}
              </span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Compact view switcher */}
          <nav className="flex items-center shrink-0 rounded-xl border border-[#EAE6E1] bg-[#F1ECE6] p-0.5 dark:border-[#1E293B] dark:bg-[#0E141F]">
            {(['explore', 'compare', 'alerts'] as const).map((tab) => {
              const isCurrent = activeTab === tab || (activeTab === 'basket' && tab === 'explore');
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => onSelectTab(tab)}
                  className={`relative rounded-lg px-3 py-1 text-xs font-semibold capitalize transition ${
                    isCurrent
                      ? 'bg-white text-orange-600 shadow-xs dark:bg-orange-500 dark:text-white'
                      : 'text-zinc-600 hover:text-zinc-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {tab}
                  {tab === 'alerts' && alertsCount > 0 && (
                    <span className="ml-1 tabular-nums text-[10px] opacity-80">({alertsCount})</span>
                  )}
                  {tab === 'alerts' && triggeredAlertsCount > 0 && (
                    <span className="ml-1 inline-block h-1.5 w-1.5 rounded-full bg-emerald-500 align-middle" />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="relative flex-1 min-w-0">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search groceries, brands, or staples..."
              className="w-full rounded-xl border border-[#EAE6E1] bg-white py-1.5 pl-8 pr-7 text-xs font-medium text-zinc-900 outline-none focus:border-orange-500 dark:border-[#243044] dark:bg-[#131A26] dark:text-white dark:focus:border-orange-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* DESKTOP WORKSPACE COMMAND BAR (> 1024px) */}
      <div className="hidden desk:flex items-center justify-between gap-3 xl:gap-4 px-5 xl:px-6 py-3">
        <div className="relative flex-1 min-w-0 max-w-xl">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search groceries, brands, or staples (e.g. Amul, Atta, Tomato, Coca-Cola)..."
            className="w-full rounded-xl border border-[#EAE6E1] bg-white py-2 pl-10 pr-16 xl:pr-20 text-xs font-medium text-zinc-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 dark:border-[#243044] dark:bg-[#131A26] dark:text-white dark:focus:border-orange-400"
          />
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="rounded p-0.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-slate-200"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            <kbd className="rounded-md border border-[#EAE6E1] bg-[#FAF8F5] px-1.5 py-0.5 text-[10px] font-bold text-zinc-500 dark:border-[#243044] dark:bg-[#0B0F17] dark:text-slate-400">
              ⌘K
            </kbd>
          </div>
        </div>

        <div className="flex items-center gap-2 xl:gap-2.5 shrink-0">
          {triggeredAlertsCount > 0 && (
            <button
              type="button"
              onClick={() => onSelectTab('alerts')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-700 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300"
            >
              <Bell className="h-3.5 w-3.5" />
              <span className="tabular-nums">{triggeredAlertsCount} Alert Hit</span>
            </button>
          )}

          <div className="flex items-center gap-1.5 rounded-xl border border-[#EAE6E1] bg-white px-2.5 py-1.5 text-[11px] text-zinc-600 dark:border-[#1E293B] dark:bg-[#131A26] dark:text-slate-300">
            <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
            <span className="tabular-nums">
              <span className="hidden xl:inline">Live • </span>
              {lastUpdatedLabel}
            </span>
          </div>

          <button
            type="button"
            onClick={onRefreshPrices}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 rounded-xl border border-orange-300 bg-white px-3 py-1.5 text-xs font-bold text-orange-600 hover:border-orange-600 hover:bg-orange-600 hover:text-white active:scale-95 transition dark:border-orange-500/40 dark:bg-[#1A2333] dark:text-orange-400 dark:hover:bg-orange-500 dark:hover:text-white"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Refreshing...' : 'Refresh Prices'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

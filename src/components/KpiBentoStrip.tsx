import { Activity, BellRing, TrendingDown, Zap } from 'lucide-react';
import { PincodePreset } from '../data/mockCatalog';
import { TerminalKpis } from '../services/priceEngine';
import { AnimatedNumber } from './AnimatedNumber';

interface KpiBentoStripProps {
  kpis: TerminalKpis;
  pincodeProfile: PincodePreset;
  alertsCount: number;
  triggeredAlertsCount: number;
}

export function KpiBentoStrip({
  kpis,
  pincodeProfile,
  alertsCount,
  triggeredAlertsCount,
}: KpiBentoStripProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 md:gap-3">
      {/* KPI 1: Avg Savings Today */}
      <div className="min-w-0 rounded-2xl border border-[#EAE6E1] bg-white p-3 md:p-3.5 dark:border-[#1E293B] dark:bg-[#131A26]">
        <div className="flex items-center justify-between gap-1">
          <span className="text-[10px] md:text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-slate-400 truncate">
            Avg. Savings Today
          </span>
          <span className="hidden sm:flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400">
            <TrendingDown className="h-3.5 w-3.5" />
          </span>
        </div>
        <div className="mt-1.5 flex items-baseline gap-1.5">
          <span className="tabular-nums text-lg md:text-xl font-extrabold text-zinc-950 dark:text-white">
            <AnimatedNumber value={kpis.avgSavingsPerItem} prefix="₹" />
          </span>
          <span className="tabular-nums rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200/70 dark:border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-300">
            ~{kpis.avgSavingsPct}%
          </span>
        </div>
        <p className="mt-1 text-[10px] md:text-[11px] text-zinc-500 dark:text-slate-400 truncate">
          Mean spread per item
        </p>
      </div>

      {/* KPI 2: Fastest Platform Here */}
      <div className="relative min-w-0 overflow-hidden rounded-2xl border border-[#EAE6E1] bg-white p-3 md:p-3.5 dark:border-[#1E293B] dark:bg-[#131A26]">
        <span
          className="absolute left-0 top-3 bottom-3 w-[3px] rounded-r-full"
          style={{ backgroundColor: kpis.fastestPlatform.color }}
        />
        <div className="flex items-center justify-between gap-1 pl-1">
          <span className="text-[10px] md:text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-slate-400 truncate">
            Fastest Here
          </span>
          <span className="hidden sm:flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400">
            <Zap className="h-3.5 w-3.5" />
          </span>
        </div>
        <div className="mt-1.5 flex items-baseline gap-1.5 pl-1">
          <span className="text-base md:text-lg font-extrabold text-zinc-950 dark:text-white truncate">
            {kpis.fastestPlatform.name.split(' ')[0]}
          </span>
          <span className="tabular-nums text-xs md:text-sm font-bold text-orange-600 dark:text-orange-400 shrink-0">
            <AnimatedNumber value={kpis.fastestAvgEta} suffix="m" />
          </span>
        </div>
        <p className="mt-1 pl-1 text-[10px] md:text-[11px] text-zinc-500 dark:text-slate-400 truncate">
          {pincodeProfile.city} ({pincodeProfile.pincode})
        </p>
      </div>

      {/* KPI 3: Items Tracked */}
      <div className="col-span-2 sm:col-span-1 min-w-0 rounded-2xl border border-[#EAE6E1] bg-white p-3 md:p-3.5 dark:border-[#1E293B] dark:bg-[#131A26]">
        <div className="flex items-center justify-between gap-1">
          <span className="text-[10px] md:text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-slate-400 truncate">
            Items Tracked
          </span>
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400">
            {triggeredAlertsCount > 0 ? (
              <BellRing className="h-3.5 w-3.5" />
            ) : (
              <Activity className="h-3.5 w-3.5" />
            )}
          </span>
        </div>
        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
          <span className="tabular-nums text-lg md:text-xl font-extrabold text-zinc-950 dark:text-white">
            {kpis.itemsTracked.toLocaleString('en-IN')}
          </span>
          <span className="tabular-nums text-[11px] font-medium text-zinc-500 dark:text-slate-400 truncate">
            / {kpis.inStockOffersCount.toLocaleString('en-IN')} quotes
          </span>
        </div>
        <p className="mt-1 text-[10px] md:text-[11px] text-zinc-500 dark:text-slate-400 truncate tabular-nums">
          {alertsCount} alert{alertsCount === 1 ? '' : 's'} armed
          {triggeredAlertsCount > 0 ? ` • ${triggeredAlertsCount} hit` : ''}
        </p>
      </div>
    </div>
  );
}

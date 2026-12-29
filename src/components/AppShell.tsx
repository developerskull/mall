import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Bell,
  BrainCircuit,
  CloudRain,
  Compass,
  Filter,
  MapPin,
  Moon,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import {
  BLINKIT_BENCHMARKS,
  CATEGORIES,
  CATALOG_ID_SET,
  Category,
  DEFAULT_SEEDED_BASKET,
  MOCK_CATALOG,
  ORDER_BENCHMARKS,
  PINCODE_DIRECTORY,
} from '../data/mockCatalog';
import {
  SortMode,
  calculateSmartBasket,
  computeTerminalKpis,
  getAllMarketSnapshots,
  resolvePincodeProfile,
} from '../services/priceEngine';
import { AlertsView } from './AlertsView';
import { BasketOptimizerPanel } from './BasketOptimizerPanel';
import { ActiveTab, BentoHeader } from './BentoHeader';
import { CompareMatrixView } from './CompareMatrixView';
import { KpiBentoStrip } from './KpiBentoStrip';
import { MobileBottomNav } from './MobileBottomNav';
import { ModelInsightsModal } from './ModelInsightsModal';
import { PincodeModal } from './PincodeModal';
import { ProductTerminalCard } from './ProductTerminalCard';

const STORAGE_KEYS = {
  pincode: 'qc_pincode_v1',
  basket: 'qc_basket_v2',
  basketSeeded: 'qc_basket_seeded_v2',
  darkMode: 'qc_dark_mode_v1',
  alerts: 'qc_price_alerts_v2',
};

const PAGE_SIZE = 24;

function readInitialPincode(): string {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.pincode);
    if (saved && /^[1-8]\d{5}$/.test(saved)) return saved;
  } catch {
    // ignore storage errors
  }
  return '400001';
}

function readInitialDarkMode(): boolean {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.darkMode);
    if (saved !== null) return saved === 'true';
  } catch {
    // ignore storage errors
  }
  return false;
}

function readInitialBasket(): Record<string, number> {
  try {
    const seededFlag = localStorage.getItem(STORAGE_KEYS.basketSeeded);
    const saved = localStorage.getItem(STORAGE_KEYS.basket);
    if (saved) {
      const parsed = JSON.parse(saved) as Record<string, number>;
      if (parsed && typeof parsed === 'object') {
        const cleaned: Record<string, number> = {};
        for (const [id, qty] of Object.entries(parsed)) {
          if (CATALOG_ID_SET.has(id) && typeof qty === 'number' && qty > 0) {
            cleaned[id] = qty;
          }
        }
        return cleaned;
      }
    }
    if (!seededFlag) {
      localStorage.setItem(STORAGE_KEYS.basketSeeded, 'true');
      return { ...DEFAULT_SEEDED_BASKET };
    }
  } catch {
    // ignore storage errors
  }
  return { ...DEFAULT_SEEDED_BASKET };
}

function readInitialAlerts(): Record<string, number> {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.alerts);
    if (saved) {
      const parsed = JSON.parse(saved) as Record<string, number>;
      if (parsed && typeof parsed === 'object') {
        const cleaned: Record<string, number> = {};
        for (const [id, target] of Object.entries(parsed)) {
          if (CATALOG_ID_SET.has(id) && typeof target === 'number' && target > 0) {
            cleaned[id] = target;
          }
        }
        return cleaned;
      }
    }
  } catch {
    // ignore storage errors
  }
  return {};
}

function formatTimeStamp(date: Date): string {
  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

export function AppShell() {
  const [pincode, setPincode] = useState<string>(readInitialPincode);
  const [darkMode, setDarkMode] = useState<boolean>(readInitialDarkMode);
  const [basketQuantities, setBasketQuantities] =
    useState<Record<string, number>>(readInitialBasket);
  const [priceAlerts, setPriceAlerts] = useState<Record<string, number>>(readInitialAlerts);

  const [activeTab, setActiveTab] = useState<ActiveTab>('explore');
  const [selectedCategory, setSelectedCategory] = useState<'All' | Category>('All');
  const [selectedBrand, setSelectedBrand] = useState<string>('All');
  const [sortMode, setSortMode] = useState<SortMode>('best-value');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  const [refreshTick, setRefreshTick] = useState<number>(0);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [lastUpdatedLabel, setLastUpdatedLabel] = useState<string>(() =>
    formatTimeStamp(new Date())
  );

  const [pincodeModalOpen, setPincodeModalOpen] = useState<boolean>(false);
  const [tabletDrawerOpen, setTabletDrawerOpen] = useState<boolean>(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState<boolean>(false);
  const [mlModalOpen, setMlModalOpen] = useState<boolean>(false);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const deferredSearchQuery = useDeferredValue(searchQuery);

  useEffect(() => {
    const anyOverlayOpen = pincodeModalOpen || tabletDrawerOpen || mobileSheetOpen || mlModalOpen;
    if (!anyOverlayOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setTabletDrawerOpen(false);
        setMobileSheetOpen(false);
        setMlModalOpen(false);
      }
    };
    const onResize = () => {
      const w = window.innerWidth;
      if (w >= 768) {
        setMobileSheetOpen(false);
      }
      if (w < 768 || w >= 1025) {
        setTabletDrawerOpen(false);
      }
    };

    window.addEventListener('keydown', onEsc);
    window.addEventListener('resize', onResize);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onEsc);
      window.removeEventListener('resize', onResize);
    };
  }, [pincodeModalOpen, tabletDrawerOpen, mobileSheetOpen, mlModalOpen]);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', darkMode ? '#0B0F17' : '#FAF8F5');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.darkMode, String(darkMode));
    } catch {
      // ignore
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.pincode, pincode);
    } catch {
      // ignore
    }
  }, [pincode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.basket, JSON.stringify(basketQuantities));
      localStorage.setItem(STORAGE_KEYS.basketSeeded, 'true');
    } catch {
      // ignore
    }
  }, [basketQuantities]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.alerts, JSON.stringify(priceAlerts));
    } catch {
      // ignore
    }
  }, [priceAlerts]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [selectedCategory, selectedBrand, searchQuery, inStockOnly, sortMode]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const pincodeProfile = useMemo(() => resolvePincodeProfile(pincode), [pincode]);

  const snapshots = useMemo(
    () => getAllMarketSnapshots(pincodeProfile, refreshTick),
    [pincodeProfile, refreshTick]
  );

  const kpis = useMemo(() => computeTerminalKpis(snapshots), [snapshots]);

  const basketSummary = useMemo(
    () => calculateSmartBasket(basketQuantities, snapshots, pincodeProfile),
    [basketQuantities, snapshots, pincodeProfile]
  );

  const availableBrands = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of MOCK_CATALOG) {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) continue;
      counts.set(item.brand, (counts.get(item.brand) ?? 0) + 1);
    }
    const top = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 40)
      .map(([brand]) => brand);
    return ['All', ...top];
  }, [selectedCategory]);

  const alertsCount = Object.keys(priceAlerts).length;
  const triggeredAlertsCount = useMemo(() => {
    let hits = 0;
    for (const [itemId, target] of Object.entries(priceAlerts)) {
      const snap = snapshots[itemId];
      if (snap?.cheapestQuote && snap.cheapestQuote.price <= target) {
        hits += 1;
      }
    }
    return hits;
  }, [priceAlerts, snapshots]);

  const filteredSnapshots = useMemo(() => {
    const q = deferredSearchQuery.trim().toLowerCase();

    const indexed = MOCK_CATALOG.map((item, originalIndex) => ({ item, originalIndex })).filter(
      ({ item }) => {
        if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
        if (selectedBrand !== 'All' && item.brand !== selectedBrand) return false;

        if (q) {
          const hay = `${item.name} ${item.brand} ${item.category} ${item.packSize} ${item.sourceSheet}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }

        if (inStockOnly) {
          const snap = snapshots[item.id];
          if (!snap || snap.inStockCount < 5) return false;
        }

        return true;
      }
    );

    const withSnap = indexed
      .map(({ item, originalIndex }) => ({
        snap: snapshots[item.id],
        originalIndex,
      }))
      .filter((entry) => Boolean(entry.snap));

    withSnap.sort((a, b) => {
      if (sortMode === 'fastest') {
        const etaA = a.snap.fastestQuote?.etaMins ?? 99;
        const etaB = b.snap.fastestQuote?.etaMins ?? 99;
        return etaA - etaB || a.snap.minPrice - b.snap.minPrice || a.originalIndex - b.originalIndex;
      }
      if (sortMode === 'cheapest') {
        return a.snap.minPrice - b.snap.minPrice || a.originalIndex - b.originalIndex;
      }
      const score = (entry: (typeof withSnap)[number]) => {
        const heroBonus = entry.originalIndex < 45 && !q ? 140 - entry.originalIndex * 2.5 : 0;
        const disc = entry.snap.cheapestQuote?.discountPct ?? 0;
        const spreadBonus = Math.min(40, entry.snap.maxSavingsAcrossApps);
        const stockBonus = entry.snap.inStockCount === 5 ? 18 : 0;
        return heroBonus + disc * 1.3 + spreadBonus + stockBonus;
      };
      return score(b) - score(a) || a.originalIndex - b.originalIndex;
    });

    return withSnap.map((entry) => entry.snap);
  }, [selectedCategory, selectedBrand, deferredSearchQuery, inStockOnly, snapshots, sortMode]);

  const visibleSnapshots = useMemo(
    () => filteredSnapshots.slice(0, visibleCount),
    [filteredSnapshots, visibleCount]
  );

  const handleUpdateQty = (itemId: string, delta: number) => {
    setBasketQuantities((prev) => {
      const nextQty = (prev[itemId] ?? 0) + delta;
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[itemId];
        return copy;
      }
      return { ...prev, [itemId]: nextQty };
    });
  };

  const handleClearBasket = () => {
    setBasketQuantities({});
  };

  const handleApplyPreset = (items: Record<string, number>) => {
    setBasketQuantities({ ...items });
  };

  const handleToggleAlert = (itemId: string, suggestedTarget: number) => {
    setPriceAlerts((prev) => {
      if (prev[itemId] !== undefined) {
        const copy = { ...prev };
        delete copy[itemId];
        return copy;
      }
      return { ...prev, [itemId]: suggestedTarget };
    });
  };

  const handleUpdateAlertTarget = (itemId: string, nextTarget: number) => {
    setPriceAlerts((prev) => ({ ...prev, [itemId]: nextTarget }));
  };

  const handleRefreshPrices = () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    setTimeout(() => {
      setRefreshTick((prev) => prev + 1);
      setLastUpdatedLabel(formatTimeStamp(new Date()));
      setIsRefreshing(false);
    }, 420);
  };

  const renderControlsBar = () => (
    <div className="space-y-2.5">
      {/* Swipeable Category Chips on Mobile, Clean Wrapping on Tablet/Desktop */}
      <div className="flex items-center gap-1.5 overflow-x-auto md:overflow-visible md:flex-wrap no-scrollbar pb-0.5">
        {(['All', ...CATEGORIES] as const).map((cat) => {
          const isSelected = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setSelectedCategory(cat);
                if (
                  cat !== 'All' &&
                  selectedBrand !== 'All' &&
                  !MOCK_CATALOG.some((i) => i.category === cat && i.brand === selectedBrand)
                ) {
                  setSelectedBrand('All');
                }
              }}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${
                isSelected
                  ? 'border-orange-600 bg-orange-600 text-white dark:border-orange-500 dark:bg-orange-500 dark:text-white'
                  : 'border-[#EAE6E1] bg-white text-zinc-600 hover:border-orange-300 hover:text-orange-700 dark:border-[#1E293B] dark:bg-[#131A26] dark:text-slate-300 dark:hover:border-orange-500/40 dark:hover:text-orange-300'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Segmented Sort Toggle + Brand Filter */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className="inline-flex rounded-xl border border-[#EAE6E1] bg-[#F1ECE6] p-0.5 dark:border-[#1E293B] dark:bg-[#0E141F]"
          role="group"
          aria-label="Sort products"
        >
          {(
            [
              { id: 'best-value', label: 'Best Value' },
              { id: 'cheapest', label: 'Cheapest' },
              { id: 'fastest', label: 'Fastest' },
            ] as const
          ).map((mode) => {
            const active = sortMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setSortMode(mode.id)}
                className={`rounded-lg px-2.5 sm:px-3 py-1.5 text-xs font-bold transition active:scale-95 ${
                  active
                    ? 'bg-white text-orange-600 shadow-xs dark:bg-orange-500 dark:text-white'
                    : 'text-zinc-600 hover:text-zinc-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {mode.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-block tabular-nums text-[11px] font-semibold text-zinc-500 dark:text-slate-400">
            {filteredSnapshots.length.toLocaleString('en-IN')} SKUs
          </span>

          <div className="relative flex items-center">
            <Filter className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-orange-500" />
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              aria-label="Filter by brand"
              className="max-w-[165px] rounded-xl border border-[#EAE6E1] bg-white py-1.5 pl-8 pr-7 text-xs font-semibold text-zinc-700 outline-none focus:border-orange-500 dark:border-[#243044] dark:bg-[#131A26] dark:text-slate-200 dark:focus:border-orange-400"
            >
              {availableBrands.map((brand) => (
                <option key={brand} value={brand}>
                  {brand === 'All' ? 'All Brands' : brand}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setInStockOnly((prev) => !prev)}
            className={`desk:hidden inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition active:scale-95 ${
              inStockOnly
                ? 'border-orange-300 bg-orange-50 text-orange-700 dark:border-orange-500/40 dark:bg-orange-500/15 dark:text-orange-300'
                : 'border-[#EAE6E1] bg-white text-zinc-600 dark:border-[#243044] dark:bg-[#131A26] dark:text-slate-300'
            }`}
          >
            <SlidersHorizontal className="h-3 w-3" />
            <span>5/5 Stock</span>
          </button>
        </div>
      </div>
    </div>
  );

  const renderExploreContent = () => {
    const remaining = Math.max(0, filteredSnapshots.length - visibleSnapshots.length);

    return (
      <div className="space-y-4">
        <KpiBentoStrip
          kpis={kpis}
          pincodeProfile={pincodeProfile}
          alertsCount={alertsCount}
          triggeredAlertsCount={triggeredAlertsCount}
        />

        {renderControlsBar()}

        {visibleSnapshots.length === 0 ? (
          <div className="rounded-2xl border border-[#EAE6E1] bg-white p-8 text-center dark:border-[#1E293B] dark:bg-[#131A26]">
            <p className="text-sm font-bold text-zinc-900 dark:text-white">
              No matching groceries found
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-slate-400">
              Try clearing your search query or switching category/brand filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setSelectedBrand('All');
                setInStockOnly(false);
              }}
              className="mt-4 rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-700 dark:bg-orange-500"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 desk:grid-cols-1 gap-2.5">
              {visibleSnapshots.map((snap) => (
                <ProductTerminalCard
                  key={snap.item.id}
                  snapshot={snap}
                  sortMode={sortMode}
                  basketQty={basketQuantities[snap.item.id] ?? 0}
                  alertTargetPrice={priceAlerts[snap.item.id] ?? null}
                  onUpdateQty={handleUpdateQty}
                  onToggleAlert={handleToggleAlert}
                />
              ))}
            </div>

            {remaining > 0 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-2 rounded-2xl border border-[#EAE6E1] bg-white px-4 py-3 dark:border-[#1E293B] dark:bg-[#131A26]">
                <span className="tabular-nums text-xs text-zinc-500 dark:text-slate-400">
                  Showing <strong className="text-zinc-900 dark:text-white">{visibleSnapshots.length}</strong> of{' '}
                  <strong className="text-zinc-900 dark:text-white">
                    {filteredSnapshots.length.toLocaleString('en-IN')}
                  </strong>{' '}
                  matching SKUs
                </span>
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  className="w-full sm:w-auto rounded-xl border border-orange-300 bg-white px-4 py-2 text-xs font-bold text-orange-600 hover:border-orange-600 hover:bg-orange-600 hover:text-white active:scale-95 transition dark:border-orange-500/40 dark:bg-[#1A2333] dark:text-orange-400 dark:hover:bg-orange-500 dark:hover:text-white tabular-nums"
                >
                  Load {Math.min(PAGE_SIZE, remaining)} More ({remaining.toLocaleString('en-IN')} left)
                </button>
              </div>
            )}
          </>
        )}
      </div>
    );
  };

  const renderMainContent = () => {
    if (activeTab === 'basket') {
      return (
        <>
          <div className="md:hidden">
            <BasketOptimizerPanel
              summary={basketSummary}
              pincodeProfile={pincodeProfile}
              basketQuantities={basketQuantities}
              onUpdateQty={handleUpdateQty}
              onClearBasket={handleClearBasket}
              onApplyPreset={handleApplyPreset}
              variant="tab"
            />
          </div>
          <div className="hidden md:block">{renderExploreContent()}</div>
        </>
      );
    }

    if (activeTab === 'alerts') {
      return (
        <AlertsView
          snapshots={snapshots}
          priceAlerts={priceAlerts}
          onToggleAlert={handleToggleAlert}
          onUpdateAlertTarget={handleUpdateAlertTarget}
          onRefreshPrices={handleRefreshPrices}
          isRefreshing={isRefreshing}
        />
      );
    }

    if (activeTab === 'compare') {
      return (
        <div className="space-y-4">
          {renderControlsBar()}
          <CompareMatrixView
            snapshots={filteredSnapshots}
            basketQuantities={basketQuantities}
            onUpdateQty={handleUpdateQty}
          />
        </div>
      );
    }

    return renderExploreContent();
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-[#FAF8F5] text-zinc-900 dark:bg-[#0B0F17] dark:text-slate-100 desk:flex">
      {/* DESKTOP LEFT RAIL (192px -> 220px) */}
      <aside className="hidden desk:flex desk:flex-col desk:w-[192px] xl:w-[220px] desk:shrink-0 desk:sticky desk:top-0 desk:h-screen desk:overflow-y-auto terminal-scroll border-r border-[#EAE6E1] bg-white px-3 xl:px-3.5 py-4 dark:border-[#1E293B] dark:bg-[#131A26]">
        {/* Brand */}
        <div className="flex items-center gap-2.5 px-1">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-orange-600 text-xs font-black tracking-tight text-white dark:bg-orange-500">
            QC
          </div>
          <div>
            <span className="block text-sm font-extrabold tracking-tight text-zinc-950 dark:text-white leading-none">
              QuickCompare
            </span>
            <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-wider text-orange-600 dark:text-orange-400">
              Price Terminal
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="mt-5 space-y-1" aria-label="Desktop workspace navigation">
          {(
            [
              { id: 'explore', label: 'Terminal Feed', icon: Compass },
              { id: 'compare', label: 'Matrix Compare', icon: ArrowLeftRight },
              {
                id: 'alerts',
                label: 'Price Alerts',
                icon: Bell,
                badge: alertsCount > 0 ? alertsCount : undefined,
              },
            ] as const
          ).map((nav) => {
            const Icon = nav.icon;
            const active = activeTab === nav.id || (activeTab === 'basket' && nav.id === 'explore');
            return (
              <button
                key={nav.id}
                type="button"
                onClick={() => setActiveTab(nav.id)}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-bold transition ${
                  active
                    ? 'bg-orange-600 text-white dark:bg-orange-500 dark:text-white'
                    : 'text-zinc-600 hover:bg-orange-50/70 hover:text-orange-700 dark:text-slate-300 dark:hover:bg-[#1A2333]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4" />
                  <span>{nav.label}</span>
                </span>
                {'badge' in nav && nav.badge !== undefined && (
                  <span
                    className={`tabular-nums rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      active
                        ? 'bg-white/25 text-white'
                        : 'bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-300'
                    }`}
                  >
                    {nav.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Pincode Selector Card */}
        <div className="mt-4 rounded-2xl border border-[#EAE6E1] bg-[#FAF8F5] p-3 dark:border-[#1E293B] dark:bg-[#0E141F]">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 dark:text-slate-400">
              Delivery Zone
            </span>
            <span className="rounded bg-orange-100 px-1.5 py-0.5 text-[9px] font-bold text-orange-700 dark:bg-orange-500/15 dark:text-orange-300">
              {pincodeProfile.blinkitTier}
            </span>
          </div>
          <div className="mt-1.5 flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-orange-600 dark:text-orange-400 shrink-0" />
            <span className="text-xs font-extrabold text-zinc-900 dark:text-white truncate">
              {pincodeProfile.city}
            </span>
          </div>
          <p className="mt-0.5 pl-5 text-[11px] font-semibold tabular-nums text-zinc-500 dark:text-slate-400">
            PIN {pincodeProfile.pincode}
          </p>
          <div className="mt-2 flex items-center gap-1 rounded-lg border border-[#EAE6E1] bg-white px-2 py-1 text-[10px] font-semibold text-zinc-600 dark:border-[#1E293B] dark:bg-[#131A26] dark:text-slate-300">
            {pincodeProfile.hasRainSurge && <CloudRain className="h-3 w-3 text-amber-500 shrink-0" />}
            <span className="truncate">{pincodeProfile.weatherNote}</span>
          </div>
          <button
            type="button"
            onClick={() => setPincodeModalOpen(true)}
            className="mt-2.5 w-full rounded-xl border border-orange-300 bg-white py-1.5 text-[11px] font-bold text-orange-600 hover:border-orange-600 hover:bg-orange-600 hover:text-white active:scale-95 transition dark:border-orange-500/40 dark:bg-[#161F2E] dark:text-orange-400 dark:hover:bg-orange-500 dark:hover:text-white"
          >
            Change Pincode
          </button>
        </div>

        {/* Quick Filters */}
        <div className="mt-4 flex-1 overflow-y-auto terminal-scroll space-y-2">
          <span className="px-1 text-[10px] font-bold uppercase tracking-wider text-zinc-500 dark:text-slate-400">
            Quick Filters
          </span>
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => setInStockOnly((prev) => !prev)}
              className={`flex w-full items-center justify-between rounded-xl border px-2.5 py-2 text-xs font-semibold transition ${
                inStockOnly
                  ? 'border-orange-300 bg-orange-50 text-orange-800 dark:border-orange-500/40 dark:bg-orange-500/15 dark:text-orange-300'
                  : 'border-[#EAE6E1] bg-[#FAF8F5] text-zinc-700 hover:bg-orange-50/40 dark:border-[#1E293B] dark:bg-[#0E141F] dark:text-slate-300'
              }`}
            >
              <span>5/5 Apps In Stock</span>
              <span
                className={`h-2 w-2 rounded-full ${
                  inStockOnly ? 'bg-orange-500' : 'bg-zinc-300 dark:bg-slate-600'
                }`}
              />
            </button>

            <button
              type="button"
              onClick={() => setSortMode('best-value')}
              className={`flex w-full items-center justify-between rounded-xl border px-2.5 py-2 text-xs font-semibold transition ${
                sortMode === 'best-value'
                  ? 'border-orange-300 bg-orange-50 text-orange-800 dark:border-orange-500/40 dark:bg-orange-500/15 dark:text-orange-300'
                  : 'border-[#EAE6E1] bg-[#FAF8F5] text-zinc-700 hover:bg-orange-50/40 dark:border-[#1E293B] dark:bg-[#0E141F] dark:text-slate-300'
              }`}
            >
              <span>Top Value Deals</span>
              <span
                className={`h-2 w-2 rounded-full ${
                  sortMode === 'best-value'
                    ? 'bg-orange-500'
                    : 'bg-zinc-300 dark:bg-slate-600'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Footer: Subtle Dataset Indicator + ML Scorecard + Dark-Mode Switch */}
        <div className="pt-3 border-t border-[#EAE6E1] dark:border-[#1E293B] space-y-2">
          <button
            type="button"
            onClick={() => setMlModalOpen(true)}
            className="flex w-full items-center justify-between rounded-xl border border-orange-200/80 bg-orange-50/75 px-3 py-1.5 text-[11px] font-bold text-orange-700 hover:bg-orange-100/80 active:scale-95 transition dark:border-orange-500/30 dark:bg-orange-500/10 dark:text-orange-300 dark:hover:bg-orange-500/20"
          >
            <span className="flex items-center gap-1.5">
              <BrainCircuit className="h-3.5 w-3.5" />
              <span>ML Models Active</span>
            </span>
            <span className="tabular-nums text-[10px] opacity-85">5 Fit</span>
          </button>

          <div className="flex items-center justify-between px-1 text-[10px] font-medium text-zinc-500 dark:text-slate-400 tabular-nums">
            <span>{MOCK_CATALOG.length.toLocaleString('en-IN')} SKUs</span>
            <span>•</span>
            <span>{PINCODE_DIRECTORY.length} PINs</span>
            <span>•</span>
            <span>5 Apps</span>
          </div>

          <button
            type="button"
            onClick={() => setDarkMode((prev) => !prev)}
            className="flex w-full items-center justify-between rounded-xl border border-[#EAE6E1] bg-[#FAF8F5] px-3 py-2 text-xs font-bold text-zinc-700 hover:border-orange-300 active:scale-95 transition dark:border-[#1E293B] dark:bg-[#0E141F] dark:text-slate-200 dark:hover:border-orange-500/40"
          >
            <span className="flex items-center gap-2">
              {darkMode ? (
                <Moon className="h-3.5 w-3.5 text-orange-400" />
              ) : (
                <Sun className="h-3.5 w-3.5 text-orange-500" />
              )}
              <span>{darkMode ? 'Dark Mode' : 'Orange & White'}</span>
            </span>
            <span
              className={`inline-flex h-4 w-7 items-center rounded-full p-0.5 transition ${
                darkMode ? 'bg-orange-500 justify-end' : 'bg-orange-200 justify-start'
              }`}
            >
              <span
                className={`h-3 w-3 rounded-full shadow-xs ${
                  darkMode ? 'bg-white' : 'bg-orange-600'
                }`}
              />
            </span>
          </button>
        </div>
      </aside>

      {/* CENTER WORKSPACE (Fluid) */}
      <div className="flex-1 min-w-0 flex flex-col">
        <BentoHeader
          pincodeProfile={pincodeProfile}
          darkMode={darkMode}
          searchQuery={searchQuery}
          isRefreshing={isRefreshing}
          lastUpdatedLabel={lastUpdatedLabel}
          activeTab={activeTab}
          basketSummary={basketSummary}
          alertsCount={alertsCount}
          triggeredAlertsCount={triggeredAlertsCount}
          onOpenPincodeModal={() => setPincodeModalOpen(true)}
          onToggleTheme={() => setDarkMode((prev) => !prev)}
          onSearchChange={setSearchQuery}
          onRefreshPrices={handleRefreshPrices}
          onOpenBasketDrawer={() => setTabletDrawerOpen(true)}
          onSelectTab={setActiveTab}
          onOpenMlModal={() => setMlModalOpen(true)}
          searchInputRef={searchInputRef}
        />

        <main
          className={`flex-1 px-3.5 md:px-5 desk:px-4 xl:px-6 pt-4 ${
            basketSummary.totalUnits > 0 && activeTab !== 'basket'
              ? 'pb-36 md:pb-8'
              : 'pb-24 md:pb-8'
          }`}
        >
          {/* Mobile status strip */}
          <div className="md:hidden mb-3 flex items-center justify-between text-[11px] text-zinc-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-medium truncate">
              <span className="h-1.5 w-1.5 rounded-full bg-orange-500 shrink-0" />
              {pincodeProfile.weatherNote}
            </span>
            <button
              type="button"
              onClick={handleRefreshPrices}
              className="inline-flex items-center gap-1 font-semibold text-zinc-700 dark:text-slate-300 shrink-0 tabular-nums"
            >
              <RefreshCw className={`h-3 w-3 ${isRefreshing ? 'animate-spin text-orange-600' : ''}`} />
              {lastUpdatedLabel}
            </button>
          </div>

          {renderMainContent()}

          {/* Subtle Footer Disclaimer */}
          <footer className="mt-8 border-t border-[#EAE6E1] pt-4 pb-2 dark:border-[#1E293B]">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-orange-600 dark:text-orange-400 shrink-0" />
                <span>
                  Grounded in Zepto.xlsx + Products CSV ({MOCK_CATALOG.length.toLocaleString('en-IN')} SKUs),
                  Blinkit dataset ({BLINKIT_BENCHMARKS.totalRecords.toLocaleString('en-IN')} rows),
                  Address/Orders CSV ({PINCODE_DIRECTORY.length} PINs, {ORDER_BENCHMARKS.totalOrders} orders),
                  BigBasket/JioMart EDA curves &amp; Store Atlas 5-app telemetry with live scikit-learn inference.
                </span>
              </span>
              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setMlModalOpen(true)}
                  className="inline-flex items-center gap-1 rounded-lg border border-orange-200 bg-orange-50 px-2 py-0.5 text-[11px] font-bold text-orange-700 hover:bg-orange-100 dark:border-orange-500/30 dark:bg-orange-500/15 dark:text-orange-300"
                >
                  <BrainCircuit className="h-3 w-3" />
                  View ML Scorecard
                </button>
                <span className="tabular-nums">LocalStorage Synced</span>
              </div>
            </div>
          </footer>
        </main>
      </div>

      {/* DESKTOP RIGHT STICKY PANEL (296px -> 340px) */}
      <aside className="hidden desk:block desk:w-[296px] xl:w-[340px] desk:shrink-0 desk:sticky desk:top-0 desk:h-screen p-3.5 pl-0 xl:p-4 xl:pl-0">
        <BasketOptimizerPanel
          summary={basketSummary}
          pincodeProfile={pincodeProfile}
          basketQuantities={basketQuantities}
          onUpdateQty={handleUpdateQty}
          onClearBasket={handleClearBasket}
          onApplyPreset={handleApplyPreset}
          variant="sidebar"
        />
      </aside>

      {/* TABLET SLIDE-OVER BASKET DRAWER (768px - 1024px) */}
      {tabletDrawerOpen && (
        <div
          className="hidden md:flex desk:hidden fixed inset-0 z-50 justify-end bg-zinc-950/45 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Smart Basket Drawer"
          onClick={() => setTabletDrawerOpen(false)}
        >
          <div
            className="h-full w-[380px] max-w-[90vw] border-l border-[#EAE6E1] bg-white shadow-2xl dark:border-[#1E293B] dark:bg-[#131A26] animate-subtle-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <BasketOptimizerPanel
              summary={basketSummary}
              pincodeProfile={pincodeProfile}
              basketQuantities={basketQuantities}
              onUpdateQty={handleUpdateQty}
              onClearBasket={handleClearBasket}
              onApplyPreset={handleApplyPreset}
              variant="drawer"
              onClose={() => setTabletDrawerOpen(false)}
            />
          </div>
        </div>
      )}

      {/* MOBILE FULL-SCREEN BASKET BOTTOM SHEET (< 768px) */}
      {mobileSheetOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 flex flex-col justify-end bg-zinc-950/55 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Smart Basket Breakdown Sheet"
          onClick={() => setMobileSheetOpen(false)}
        >
          <div
            className="h-[92vh] w-full rounded-t-3xl overflow-hidden border-t border-[#EAE6E1] bg-white shadow-2xl dark:border-[#1E293B] dark:bg-[#131A26] animate-subtle-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <BasketOptimizerPanel
              summary={basketSummary}
              pincodeProfile={pincodeProfile}
              basketQuantities={basketQuantities}
              onUpdateQty={handleUpdateQty}
              onClearBasket={handleClearBasket}
              onApplyPreset={handleApplyPreset}
              variant="sheet"
              onClose={() => setMobileSheetOpen(false)}
            />
          </div>
        </div>
      )}

      {/* MOBILE FIXED BOTTOM NAVIGATION & FLOATING WINNER STRIP */}
      <MobileBottomNav
        activeTab={activeTab}
        basketSummary={basketSummary}
        alertsCount={alertsCount}
        triggeredAlertsCount={triggeredAlertsCount}
        onSelectTab={setActiveTab}
        onOpenBasketSheet={() => setMobileSheetOpen(true)}
      />

      {/* PINCODE SELECTION MODAL */}
      <PincodeModal
        isOpen={pincodeModalOpen}
        currentProfile={pincodeProfile}
        onClose={() => setPincodeModalOpen(false)}
        onSelectPincode={setPincode}
      />

      {/* ML MODEL SCORECARD MODAL */}
      <ModelInsightsModal
        isOpen={mlModalOpen}
        onClose={() => setMlModalOpen(false)}
      />
    </div>
  );
}

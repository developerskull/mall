import {
  BLINKIT_BENCHMARKS,
  CatalogItem,
  EDA_BENCHMARKS,
  MOCK_CATALOG,
  PINCODE_DIRECTORY,
  PINCODE_PRESETS,
  PLATFORM_MAP,
  PLATFORMS,
  PincodeDirectoryEntry,
  PincodePreset,
  PlatformId,
  PlatformMeta,
} from '../data/mockCatalog';
import {
  STORE_ATLAS_CALIBRATION,
  predictBlinkitVelocityIndex,
  predictOrderEtaMinutes,
  predictZeptoDiscountPct,
  predictZeptoStockoutRisk,
} from './mlPredictor';

export type SortMode = 'cheapest' | 'fastest' | 'best-value';

export interface PlatformQuote {
  platformId: PlatformId;
  platform: PlatformMeta;
  price: number;
  mrp: number;
  savingsVsMrp: number;
  discountPct: number;
  etaMins: number;
  inStock: boolean;
  isCheapest: boolean;
  isFastest: boolean;
  isDatasetAnchored: boolean;
  datasetBadgeLabel?: string;
}

export interface ProductMarketSnapshot {
  item: CatalogItem;
  quotes: Record<PlatformId, PlatformQuote>;
  orderedQuotes: PlatformQuote[];
  cheapestQuote: PlatformQuote | null;
  fastestQuote: PlatformQuote | null;
  bestValueQuote: PlatformQuote | null;
  minPrice: number;
  maxPrice: number;
  minEta: number;
  maxEta: number;
  maxSavingsAcrossApps: number;
  inStockCount: number;
  mlPredictedDiscountPct: number;
  mlStockoutRiskPct: number;
  mlDemandVelocityIndex: number;
}

export interface BasketItemRef {
  item: CatalogItem;
  qty: number;
}

export interface PlatformBasketBreakdown {
  platformId: PlatformId;
  platform: PlatformMeta;
  isComplete: boolean;
  availableItemCount: number;
  totalDistinctItems: number;
  outOfStockItems: CatalogItem[];
  subtotal: number;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  amountNeededForFreeDelivery: number;
  handlingFee: number;
  smallCartFee: number;
  smallCartThreshold: number;
  surgeFee: number;
  landedTotal: number;
  estimatedEtaMins: number;
  mrpTotal: number;
  lineDetails: Array<{
    item: CatalogItem;
    qty: number;
    unitPrice: number;
    lineTotal: number;
    inStock: boolean;
  }>;
}

export interface SmartBasketSummary {
  totalUnits: number;
  totalDistinctItems: number;
  rankings: PlatformBasketBreakdown[];
  winner: PlatformBasketBreakdown | null;
  runnerUp: PlatformBasketBreakdown | null;
  mostExpensiveCompleteOrAny: PlatformBasketBreakdown | null;
  savingsVsSecond: number;
  savingsVsMostExpensive: number;
  hasAnyOutOfStockWarning: boolean;
}

export interface TerminalKpis {
  avgSavingsPerItem: number;
  avgSavingsPct: number;
  fastestPlatform: PlatformMeta;
  fastestAvgEta: number;
  itemsTracked: number;
  inStockOffersCount: number;
  totalPossibleOffers: number;
}

const PINCODE_DIR_MAP: Record<string, PincodeDirectoryEntry> = PINCODE_DIRECTORY.reduce(
  (acc, entry) => {
    acc[entry.pincode] = entry;
    return acc;
  },
  {} as Record<string, PincodeDirectoryEntry>
);

/** Deterministic FNV-1a 32-bit hash for reproducible pincode & refresh seeds */
function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededUnit(seed: string): number {
  const h = hashString(seed);
  return (h % 100000) / 100000;
}

function seededJitter(seed: string, minAbs: number, maxAbs: number): number {
  const u = seededUnit(seed);
  const sign = seededUnit(`${seed}:sign`) < 0.5 ? -1 : 1;
  const mag = minAbs + Math.floor(u * (maxAbs - minAbs + 1));
  return sign * mag;
}

const REGION_BY_PREFIX: Record<
  string,
  { city: string; state: string; tier: 'Metro' | 'Tier-2'; blinkitTier: 'Tier 1' | 'Tier 2' | 'Tier 3' }
> = {
  '11': { city: 'New Delhi', state: 'Delhi', tier: 'Metro', blinkitTier: 'Tier 1' },
  '12': { city: 'Gurugram', state: 'Haryana', tier: 'Metro', blinkitTier: 'Tier 1' },
  '20': { city: 'Noida', state: 'Uttar Pradesh', tier: 'Metro', blinkitTier: 'Tier 2' },
  '30': { city: 'Jaipur', state: 'Rajasthan', tier: 'Tier-2', blinkitTier: 'Tier 2' },
  '38': { city: 'Ahmedabad', state: 'Gujarat', tier: 'Metro', blinkitTier: 'Tier 2' },
  '40': { city: 'Mumbai', state: 'Maharashtra', tier: 'Metro', blinkitTier: 'Tier 1' },
  '41': { city: 'Pune', state: 'Maharashtra', tier: 'Metro', blinkitTier: 'Tier 2' },
  '413': { city: 'Latur', state: 'Maharashtra', tier: 'Tier-2', blinkitTier: 'Tier 3' },
  '44': { city: 'Nagpur', state: 'Maharashtra', tier: 'Tier-2', blinkitTier: 'Tier 2' },
  '50': { city: 'Hyderabad', state: 'Telangana', tier: 'Metro', blinkitTier: 'Tier 1' },
  '56': { city: 'Bengaluru', state: 'Karnataka', tier: 'Metro', blinkitTier: 'Tier 1' },
  '60': { city: 'Chennai', state: 'Tamil Nadu', tier: 'Metro', blinkitTier: 'Tier 1' },
  '68': { city: 'Kochi', state: 'Kerala', tier: 'Tier-2', blinkitTier: 'Tier 2' },
  '70': { city: 'Kolkata', state: 'West Bengal', tier: 'Metro', blinkitTier: 'Tier 1' },
  '75': { city: 'Bhubaneswar', state: 'Odisha', tier: 'Tier-2', blinkitTier: 'Tier 3' },
  '80': { city: 'Patna', state: 'Bihar', tier: 'Tier-2', blinkitTier: 'Tier 3' },
};

export function isValidIndianPincode(raw: string): boolean {
  return /^[1-8]\d{5}$/.test(raw.trim());
}

/**
 * Resolves curated presets, any of the 200 real addresses in `address.csv`,
 * or any valid 6-digit Indian pincode into a deterministic serviceability profile.
 */
export function resolvePincodeProfile(rawPincode: string): PincodePreset {
  const clean = rawPincode.trim();
  const preset = PINCODE_PRESETS.find((p) => p.pincode === clean);
  if (preset) return preset;

  const dirEntry = PINCODE_DIR_MAP[clean];
  const prefix3 = clean.slice(0, 3);
  const prefix2 = clean.slice(0, 2);
  const fallbackMetro = Number(clean[0]) <= 6 && seededUnit(`${clean}:tier`) > 0.45;

  const region = dirEntry
    ? {
        city: dirEntry.city,
        area: dirEntry.area,
        state: dirEntry.state,
        tier: dirEntry.tier,
        blinkitTier: dirEntry.blinkitTier,
        storeCount: dirEntry.storeCount,
        observedAvgEta: dirEntry.observedAvgEta,
      }
    : {
        ...(REGION_BY_PREFIX[prefix3] ??
          REGION_BY_PREFIX[prefix2] ?? {
            city: `PIN Zone ${clean.slice(0, 3)}xxx`,
            state: 'India',
            tier: fallbackMetro ? 'Metro' : 'Tier-2',
            blinkitTier: fallbackMetro ? 'Tier 2' : 'Tier 3',
          }),
        area: `Sector ${clean.slice(3)}`,
        storeCount: undefined,
        observedAvgEta: undefined,
      };

  const isMetro = region.tier === 'Metro';
  const weatherRoll = seededUnit(`${clean}:weather`);
  const hasRainSurge = weatherRoll > 0.62;
  const weatherNote =
    weatherRoll > 0.84
      ? 'Heavy Rain • Surge Active'
      : hasRainSurge
        ? 'Peak Demand • Mild Surge'
        : 'Clear • Normal Dispatch';

  const baseEtas = {} as Record<PlatformId, number>;
  const surgeFees = {} as Record<PlatformId, number>;
  const priceFactors = {} as Record<PlatformId, number>;

  // Calibrate ETA scale using ML order baseline + empirical store observations when present
  const mlBaseEta = predictOrderEtaMinutes({ city: region.city, timeOfDay: 'Evening' });
  const etaCalibration = region.observedAvgEta
    ? Math.round((region.observedAvgEta - mlBaseEta) * 0.6)
    : 0;

  for (const p of PLATFORMS) {
    const uEta = seededUnit(`${clean}:${p.id}:eta`);
    const tierOffset = isMetro ? 0 : 7;
    const platformBias =
      p.id === 'blinkit'
        ? 8
        : p.id === 'zepto'
          ? isMetro
            ? 8
            : 14
          : p.id === 'instamart'
            ? 10
            : p.id === 'bbnow'
              ? 13
              : 14;
    baseEtas[p.id] = Math.max(7, Math.round(platformBias + tierOffset + etaCalibration + uEta * 7));

    const surgeRoll = seededUnit(`${clean}:${p.id}:surge`);
    surgeFees[p.id] = hasRainSurge && surgeRoll > 0.45 ? (weatherRoll > 0.84 ? 15 : 10) : 0;

    if (p.id === 'blinkit') {
      priceFactors[p.id] = BLINKIT_BENCHMARKS.tiers[region.blinkitTier].priceCompetitiveness;
    } else if (p.id === 'zepto') {
      priceFactors[p.id] = 1.0;
    } else {
      const factorRoll = seededUnit(`${clean}:${p.id}:factor`);
      priceFactors[p.id] = Number((0.96 + factorRoll * 0.07).toFixed(3));
    }
  }

  return {
    pincode: clean,
    city: region.city,
    area: region.area,
    state: region.state,
    tier: region.tier,
    blinkitTier: region.blinkitTier,
    storeCount: region.storeCount,
    observedAvgEta: region.observedAvgEta,
    weatherNote,
    hasRainSurge,
    baseEtas,
    surgeFees,
    priceFactors,
  };
}

/**
 * Computes pricing, ETA, and stock availability across all 5 platforms:
 * - Zepto anchors to uploaded Zepto.xlsx (or Products CSV when new SKU).
 * - Blinkit applies empirical category & outlet-tier factors from Tableau BlinkIT Grocery Project (8,523 rows).
 * - Instamart, bbnow, and JioMart Express model deterministic competition around baseline MRP/selling price.
 */
export function getItemMarketSnapshot(
  item: CatalogItem,
  pincodeProfile: PincodePreset,
  refreshTick: number
): ProductMarketSnapshot {
  const quotes = {} as Record<PlatformId, PlatformQuote>;
  const tempList: PlatformQuote[] = [];
  let nonZeptoOosUsed = 0;

  const blinkitCatFactor = BLINKIT_BENCHMARKS.categories[item.category]?.priceFactor ?? 1.0;

  // Trained ML predictions (RandomForest discount %, LogisticRegression OOS risk, GradientBoosting demand velocity)
  const mlDiscountPct = predictZeptoDiscountPct({
    cacheKey: item.id,
    mrpInr: item.mrp,
    weightInGms: item.weightInGms,
    category: item.category,
  });
  const mlOosRisk = predictZeptoStockoutRisk({
    cacheKey: item.id,
    mrpInr: item.mrp,
    weightInGms: item.weightInGms,
    discountPct: mlDiscountPct,
    category: item.category,
  });
  const mlVelocityIndex = predictBlinkitVelocityIndex({
    cacheKey: `${pincodeProfile.blinkitTier}:${item.id}`,
    mrpInr: item.mrp,
    weightInGms: item.weightInGms,
    category: item.category,
    blinkitTier: pincodeProfile.blinkitTier,
  });
  const cityDiscDelta = STORE_ATLAS_CALIBRATION.cityDiscountDeltas[pincodeProfile.city] ?? 0;

  for (const platform of PLATFORMS) {
    const seedBase = `${pincodeProfile.pincode}:${item.id}:${platform.id}`;
    let inStock: boolean;
    let price: number;
    let isDatasetAnchored = false;
    let datasetBadgeLabel: string | undefined;

    if (platform.id === 'zepto') {
      inStock = !item.zeptoOutOfStock;
      isDatasetAnchored = true;
      datasetBadgeLabel =
        item.sourceDataset === 'Products CSV' ? 'Products CSV' : 'Zepto.xlsx';
      let rawZepto = item.zeptoPrice;
      if (refreshTick > 0) {
        const jitter = seededJitter(
          `${seedBase}:refresh:${refreshTick}:p`,
          1,
          item.zeptoPrice < 30 ? 2 : 4
        );
        rawZepto += jitter;
      }
      const minAllowed = Math.max(5, Math.round(item.mrp * 0.45));
      const maxAllowed = item.isPackagedMrpStrict ? item.mrp : Math.round(item.mrp * 1.05);
      price = Math.min(maxAllowed, Math.max(minAllowed, Math.round(rawZepto)));
    } else {
      const ebStats = STORE_ATLAS_CALIBRATION.platforms[platform.id];
      const oosThreshold = Math.min(0.14, Math.max(0.03, mlOosRisk * 0.55 + (1 - ebStats.shrunkInStockRate) * 0.12));
      const stockRoll = seededUnit(`${seedBase}:stock`);
      inStock = !(stockRoll < oosThreshold && nonZeptoOosUsed < 1);
      if (!inStock) nonZeptoOosUsed += 1;

      const spreadRoll = seededUnit(`${seedBase}:price`);
      // High-velocity items tighten Blinkit markup smoothly using trained Gradient Boosting velocity
      const velocityAdj = platform.id === 'blinkit' ? 1.03 - mlVelocityIndex * 0.03 : 1.0;
      const factor =
        platform.id === 'blinkit'
          ? pincodeProfile.priceFactors.blinkit * blinkitCatFactor * velocityAdj
          : pincodeProfile.priceFactors[platform.id];

      if (platform.id === 'blinkit') {
        isDatasetAnchored = true;
        datasetBadgeLabel = 'Blinkit + Atlas';
      } else if (platform.id === 'instamart') {
        isDatasetAnchored = true;
        datasetBadgeLabel = 'Store Atlas';
      } else if (platform.id === 'bbnow') {
        isDatasetAnchored = true;
        datasetBadgeLabel = 'BB EDA + Atlas';
      } else if (platform.id === 'jiomart') {
        isDatasetAnchored = true;
        datasetBadgeLabel = EDA_BENCHMARKS.jiomart.samplePriceAnchors[item.id]
          ? 'JioMart EDA'
          : 'JioMart Atlas';
      }

      const anchor = item.zeptoPrice;
      const mlAnchorPrice = item.mrp * (1 - mlDiscountPct / 100);
      let rawPrice: number;
      if (platform.id === 'jiomart' && EDA_BENCHMARKS.jiomart.samplePriceAnchors[item.id]) {
        rawPrice = EDA_BENCHMARKS.jiomart.samplePriceAnchors[item.id];
      } else if (platform.id === 'bbnow') {
        // Blend BigBasket quartile curve + Empirical Bayes prior + trained SKU price expectation
        const ratios = EDA_BENCHMARKS.bigbasket.quartileSaleToMrpRatio;
        const bbRatio = item.mrp <= 100 ? ratios.low : item.mrp <= 250 ? ratios.mid : ratios.high;
        const bbBaseline = item.mrp * bbRatio;
        const blended = bbBaseline * 0.38 + anchor * 0.42 + mlAnchorPrice * 0.20;
        const delta = (spreadRoll - 0.45) * (anchor <= 50 ? 5 : 13);
        rawPrice = Math.round(blended * pincodeProfile.priceFactors.bbnow + delta);
      } else if (platform.id === 'instamart') {
        // Store Atlas Empirical Bayes calibration (22.3% shrunk disc) + trained RF SKU discount
        const sellsBelowMrp = seededUnit(`${seedBase}:belowMrp`) * 100 < ebStats.shrunkBelowMrpPct;
        const effDisc = Math.max(0, (ebStats.shrunkDiscountPct + cityDiscDelta) * 0.40 + mlDiscountPct * 0.28);
        const targetDiscFactor = sellsBelowMrp ? 1 - effDisc / 100 : 1.0;
        const atlasAnchor = item.mrp * targetDiscFactor;
        const blended = atlasAnchor * 0.38 + anchor * 0.62;
        const delta = (spreadRoll - 0.45) * (anchor <= 50 ? 5 : 12);
        rawPrice = Math.round(blended * factor + delta);
      } else if (platform.id === 'jiomart') {
        // Store Atlas Empirical Bayes calibration (90.6% shrunk <MRP, 22.97% shrunk disc) + RF prior
        const sellsBelowMrp = seededUnit(`${seedBase}:belowMrp`) * 100 < ebStats.shrunkBelowMrpPct;
        const effDisc = Math.max(0, (ebStats.shrunkDiscountPct + cityDiscDelta) * 0.42 + mlDiscountPct * 0.28);
        const targetDiscFactor = sellsBelowMrp ? 1 - effDisc / 100 : 1.0;
        const atlasAnchor = item.mrp * targetDiscFactor;
        const blended = atlasAnchor * 0.38 + anchor * 0.62;
        const delta = (spreadRoll - 0.48) * (anchor <= 50 ? 5 : 12);
        rawPrice = Math.round(blended * factor + delta);
      } else if (anchor <= 35) {
        const offset = Math.round((spreadRoll - 0.45) * 6);
        rawPrice = Math.round(anchor * factor + offset);
      } else if (anchor <= 100) {
        const offset = Math.round((spreadRoll - 0.45) * 14);
        rawPrice = Math.round(anchor * factor + offset);
      } else {
        const pctSpread = 0.92 + spreadRoll * 0.14;
        rawPrice = Math.round(anchor * factor * pctSpread);
      }

      if (refreshTick > 0) {
        const jitter = seededJitter(
          `${seedBase}:refresh:${refreshTick}:p`,
          1,
          anchor < 30 ? 2 : 5
        );
        rawPrice += jitter;
      }

      const minAllowed = Math.max(5, Math.round(item.mrp * 0.45));
      const maxAllowed = item.isPackagedMrpStrict
        ? item.mrp
        : Math.max(Math.round(item.mrp * 1.6), rawPrice);
      price = Math.min(maxAllowed, Math.max(minAllowed, rawPrice));
    }

    const etaDelta = Math.round((seededUnit(`${seedBase}:eta`) - 0.4) * 5);
    const etaJitter = refreshTick > 0 ? seededJitter(`${seedBase}:refresh:${refreshTick}:e`, 1, 3) : 0;
    const etaMins = Math.max(6, pincodeProfile.baseEtas[platform.id] + etaDelta + etaJitter);

    const savingsVsMrp = Math.max(0, Math.round(item.mrp - price));
    const discountPct =
      item.mrp > 0 ? Math.max(0, Math.round(((item.mrp - price) / item.mrp) * 100)) : 0;

    const quote: PlatformQuote = {
      platformId: platform.id,
      platform,
      price,
      mrp: item.mrp,
      savingsVsMrp,
      discountPct,
      etaMins,
      inStock,
      isCheapest: false,
      isFastest: false,
      isDatasetAnchored,
      datasetBadgeLabel,
    };

    quotes[platform.id] = quote;
    tempList.push(quote);
  }

  const inStockQuotes = tempList.filter((q) => q.inStock);
  const minPrice = inStockQuotes.length ? Math.min(...inStockQuotes.map((q) => q.price)) : 0;
  const maxPrice = inStockQuotes.length ? Math.max(...inStockQuotes.map((q) => q.price)) : 0;
  const minEta = inStockQuotes.length ? Math.min(...inStockQuotes.map((q) => q.etaMins)) : 0;
  const maxEta = inStockQuotes.length ? Math.max(...inStockQuotes.map((q) => q.etaMins)) : 0;

  const cheapestSorted = [...inStockQuotes].sort((a, b) => a.price - b.price || a.etaMins - b.etaMins);
  const fastestSorted = [...inStockQuotes].sort((a, b) => a.etaMins - b.etaMins || a.price - b.price);

  const cheapestQuote = cheapestSorted[0] ?? null;
  const fastestQuote = fastestSorted[0] ?? null;

  if (cheapestQuote) {
    quotes[cheapestQuote.platformId].isCheapest = true;
  }
  if (fastestQuote) {
    quotes[fastestQuote.platformId].isFastest = true;
  }

  const bestValueQuote =
    [...inStockQuotes].sort((a, b) => {
      const priceNormA = maxPrice === minPrice ? 0 : (a.price - minPrice) / (maxPrice - minPrice);
      const priceNormB = maxPrice === minPrice ? 0 : (b.price - minPrice) / (maxPrice - minPrice);
      const etaNormA = maxEta === minEta ? 0 : (a.etaMins - minEta) / (maxEta - minEta);
      const etaNormB = maxEta === minEta ? 0 : (b.etaMins - minEta) / (maxEta - minEta);
      return priceNormA * 0.72 + etaNormA * 0.28 - (priceNormB * 0.72 + etaNormB * 0.28);
    })[0] ?? null;

  const orderedQuotes = PLATFORMS.map((p) => quotes[p.id]);

  return {
    item,
    quotes,
    orderedQuotes,
    cheapestQuote,
    fastestQuote,
    bestValueQuote,
    minPrice,
    maxPrice,
    minEta,
    maxEta,
    maxSavingsAcrossApps: Math.max(0, Math.round(maxPrice - minPrice)),
    inStockCount: inStockQuotes.length,
    mlPredictedDiscountPct: Number(mlDiscountPct.toFixed(1)),
    mlStockoutRiskPct: Math.round(mlOosRisk * 100),
    mlDemandVelocityIndex: Number(mlVelocityIndex.toFixed(2)),
  };
}

export function getAllMarketSnapshots(
  pincodeProfile: PincodePreset,
  refreshTick: number,
  catalog: CatalogItem[] = MOCK_CATALOG
): Record<string, ProductMarketSnapshot> {
  const map: Record<string, ProductMarketSnapshot> = {};
  for (const item of catalog) {
    map[item.id] = getItemMarketSnapshot(item, pincodeProfile, refreshTick);
  }
  return map;
}

/**
 * True Landed Cost Calculator for Smart Basket:
 * Subtotal + Delivery Fee (free >= ₹199) + Handling Fee + Small Cart Fee (< ₹99) + Surge/Rain Fee
 */
export function calculateSmartBasket(
  basketQuantities: Record<string, number>,
  snapshots: Record<string, ProductMarketSnapshot>,
  pincodeProfile: PincodePreset,
  catalog: CatalogItem[] = MOCK_CATALOG
): SmartBasketSummary {
  const activeItems: BasketItemRef[] = [];
  let totalUnits = 0;

  for (const item of catalog) {
    const qty = basketQuantities[item.id] ?? 0;
    if (qty > 0) {
      activeItems.push({ item, qty });
      totalUnits += qty;
    }
  }

  if (activeItems.length === 0) {
    return {
      totalUnits: 0,
      totalDistinctItems: 0,
      rankings: [],
      winner: null,
      runnerUp: null,
      mostExpensiveCompleteOrAny: null,
      savingsVsSecond: 0,
      savingsVsMostExpensive: 0,
      hasAnyOutOfStockWarning: false,
    };
  }

  const breakdowns: PlatformBasketBreakdown[] = PLATFORMS.map((platform) => {
    let subtotal = 0;
    let mrpTotal = 0;
    let maxLineEta = pincodeProfile.baseEtas[platform.id];
    const outOfStockItems: CatalogItem[] = [];

    const lineDetails = activeItems.map(({ item, qty }) => {
      const snap = snapshots[item.id];
      const quote = snap?.quotes[platform.id];
      const inStock = quote ? quote.inStock : true;
      const unitPrice = quote ? quote.price : item.basePrice;
      const eta = quote ? quote.etaMins : pincodeProfile.baseEtas[platform.id];

      if (eta > maxLineEta) maxLineEta = eta;

      if (!inStock) {
        outOfStockItems.push(item);
        return {
          item,
          qty,
          unitPrice,
          lineTotal: 0,
          inStock: false,
        };
      }

      const lineTotal = unitPrice * qty;
      subtotal += lineTotal;
      mrpTotal += item.mrp * qty;

      return {
        item,
        qty,
        unitPrice,
        lineTotal,
        inStock: true,
      };
    });

    subtotal = Math.round(subtotal);
    mrpTotal = Math.round(mrpTotal);

    const hasAvailableItems = subtotal > 0;
    const deliveryFee =
      !hasAvailableItems || subtotal >= platform.freeDeliveryAbove ? 0 : platform.deliveryFee;
    const handlingFee = hasAvailableItems ? platform.handlingFee : 0;
    const smallCartFee =
      hasAvailableItems && subtotal < platform.smallCartBelow ? platform.smallCartFee : 0;
    const surgeFee = hasAvailableItems ? pincodeProfile.surgeFees[platform.id] : 0;

    const landedTotal = subtotal + deliveryFee + handlingFee + smallCartFee + surgeFee;

    return {
      platformId: platform.id,
      platform,
      isComplete: outOfStockItems.length === 0,
      availableItemCount: activeItems.length - outOfStockItems.length,
      totalDistinctItems: activeItems.length,
      outOfStockItems,
      subtotal,
      deliveryFee,
      freeDeliveryThreshold: platform.freeDeliveryAbove,
      amountNeededForFreeDelivery: Math.max(0, platform.freeDeliveryAbove - subtotal),
      handlingFee,
      smallCartFee,
      smallCartThreshold: platform.smallCartBelow,
      surgeFee,
      landedTotal,
      estimatedEtaMins: maxLineEta,
      mrpTotal,
      lineDetails,
    };
  });

  const rankings = [...breakdowns].sort((a, b) => {
    if (a.isComplete !== b.isComplete) return a.isComplete ? -1 : 1;
    if (a.availableItemCount !== b.availableItemCount) {
      return b.availableItemCount - a.availableItemCount;
    }
    return a.landedTotal - b.landedTotal || a.estimatedEtaMins - b.estimatedEtaMins;
  });

  const completePlatforms = rankings.filter((r) => r.isComplete);
  const comparisonPool = completePlatforms.length >= 2 ? completePlatforms : rankings;

  const winner = rankings[0] ?? null;
  const runnerUp = comparisonPool[1] ?? null;
  const mostExpensiveCompleteOrAny =
    comparisonPool.length > 0 ? comparisonPool[comparisonPool.length - 1] : null;

  const savingsVsSecond =
    winner && runnerUp && winner.isComplete === runnerUp.isComplete
      ? Math.max(0, runnerUp.landedTotal - winner.landedTotal)
      : 0;

  const savingsVsMostExpensive =
    winner && mostExpensiveCompleteOrAny && winner.isComplete === mostExpensiveCompleteOrAny.isComplete
      ? Math.max(0, mostExpensiveCompleteOrAny.landedTotal - winner.landedTotal)
      : 0;

  const hasAnyOutOfStockWarning = rankings.some((r) => !r.isComplete);

  return {
    totalUnits,
    totalDistinctItems: activeItems.length,
    rankings,
    winner,
    runnerUp,
    mostExpensiveCompleteOrAny,
    savingsVsSecond,
    savingsVsMostExpensive,
    hasAnyOutOfStockWarning,
  };
}

export function computeTerminalKpis(
  snapshots: Record<string, ProductMarketSnapshot>,
  catalog: CatalogItem[] = MOCK_CATALOG
): TerminalKpis {
  const list = catalog.map((item) => snapshots[item.id]).filter(Boolean);
  if (list.length === 0) {
    return {
      avgSavingsPerItem: 0,
      avgSavingsPct: 0,
      fastestPlatform: PLATFORM_MAP.blinkit,
      fastestAvgEta: 10,
      itemsTracked: 0,
      inStockOffersCount: 0,
      totalPossibleOffers: 0,
    };
  }

  let totalSpread = 0;
  let totalSpreadPct = 0;
  let inStockOffersCount = 0;

  const etaTotals: Record<PlatformId, { sum: number; count: number }> = {
    blinkit: { sum: 0, count: 0 },
    zepto: { sum: 0, count: 0 },
    instamart: { sum: 0, count: 0 },
    bbnow: { sum: 0, count: 0 },
    jiomart: { sum: 0, count: 0 },
  };

  for (const snap of list) {
    totalSpread += snap.maxSavingsAcrossApps;
    if (snap.maxPrice > 0) {
      totalSpreadPct += (snap.maxSavingsAcrossApps / snap.maxPrice) * 100;
    }
    for (const q of snap.orderedQuotes) {
      if (q.inStock) {
        inStockOffersCount += 1;
        etaTotals[q.platformId].sum += q.etaMins;
        etaTotals[q.platformId].count += 1;
      }
    }
  }

  let fastestPlatform = PLATFORMS[0];
  let fastestAvgEta = Number.POSITIVE_INFINITY;

  for (const p of PLATFORMS) {
    const stat = etaTotals[p.id];
    const avg = stat.count > 0 ? stat.sum / stat.count : 99;
    if (avg < fastestAvgEta) {
      fastestAvgEta = avg;
      fastestPlatform = p;
    }
  }

  return {
    avgSavingsPerItem: Math.round(totalSpread / list.length),
    avgSavingsPct: Math.round(totalSpreadPct / list.length),
    fastestPlatform,
    fastestAvgEta: Math.round(fastestAvgEta),
    itemsTracked: list.length,
    inStockOffersCount,
    totalPossibleOffers: list.length * PLATFORMS.length,
  };
}

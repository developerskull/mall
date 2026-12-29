import blinkitBenchmarksRaw from './blinkitBenchmarks.json';
import catalogDatasetRaw from './catalogDataset.json';
import edaBenchmarksRaw from './edaBenchmarks.json';
import orderBenchmarksRaw from './orderBenchmarks.json';
import pincodeDirectoryRaw from './pincodeDirectory.json';
import storeAtlasBenchmarksRaw from './storeAtlasBenchmarks.json';

export type PlatformId = 'blinkit' | 'zepto' | 'instamart' | 'bbnow' | 'jiomart';

export type Category =
  | 'Dairy & Eggs'
  | 'Produce'
  | 'Staples'
  | 'Beverages'
  | 'Snacks'
  | 'Packaged & Meat'
  | 'Home & Care';

export type DatasetSource = 'Zepto.xlsx' | 'Products CSV' | 'Zepto.xlsx + Orders CSV';

export interface PlatformMeta {
  id: PlatformId;
  name: string;
  shortName: string;
  color: string;
  /** Contrasting foreground text when rendered on a solid badge of `color` */
  badgeTextColor: string;
  deliveryFee: number;
  freeDeliveryAbove: number;
  handlingFee: number;
  smallCartFee: number;
  smallCartBelow: number;
  tagline: string;
  dataProvenance: string;
}

export interface CatalogItem {
  id: string;
  name: string;
  brand: string;
  category: Category;
  packSize: string;
  mrp: number;
  basePrice: number;
  zeptoPrice: number;
  zeptoDiscountPct: number;
  zeptoAvailableQty: number;
  zeptoOutOfStock: boolean;
  weightInGms: number;
  sourceSheet: string;
  sourceDataset: DatasetSource;
  isPackagedMrpStrict: boolean;
  tags: string[];
  badgeTone: 'sky' | 'amber' | 'emerald' | 'rose' | 'violet' | 'orange';
}

export interface PincodeDirectoryEntry {
  pincode: string;
  area: string;
  city: string;
  state: string;
  tier: 'Metro' | 'Tier-2';
  blinkitTier: 'Tier 1' | 'Tier 2' | 'Tier 3';
  storeCount: number;
  observedAvgEta: number;
}

export interface PincodePreset {
  pincode: string;
  city: string;
  area: string;
  state: string;
  tier: 'Metro' | 'Tier-2';
  blinkitTier: 'Tier 1' | 'Tier 2' | 'Tier 3';
  storeCount?: number;
  observedAvgEta?: number;
  weatherNote: string;
  hasRainSurge: boolean;
  /** Deterministic base ETA (minutes) per platform */
  baseEtas: Record<PlatformId, number>;
  /** Deterministic rain/surge fee (INR) per platform */
  surgeFees: Record<PlatformId, number>;
  /** Subtle regional pricing multiplier per platform */
  priceFactors: Record<PlatformId, number>;
}

export interface BlinkitBenchmarks {
  totalRecords: number;
  overallAvgMrp: number;
  overallAvgSales: number;
  tiers: Record<
    'Tier 1' | 'Tier 2' | 'Tier 3',
    {
      count: number;
      avgMrp: number;
      avgOutletSales: number;
      priceCompetitiveness: number;
    }
  >;
  categories: Record<
    string,
    {
      count: number;
      avgMrp: number;
      avgOutletSales: number;
      priceFactor: number;
    }
  >;
}

export interface OrderBenchmarks {
  totalOrders: number;
  totalProductsCsv: number;
  totalPincodesCsv: number;
  totalDarkStoresCsv: number;
  avgDeliveryMins: number;
  avgDiscountInr: number;
  timeOfDayAvgEta: Record<string, number>;
}

interface RawCatalogRow {
  id: string;
  name: string;
  brand: string;
  category: Category;
  packSize: string;
  mrp: number;
  zeptoPrice: number;
  zeptoDiscountPct: number;
  zeptoAvailableQty: number;
  zeptoOutOfStock: boolean;
  weightInGms: number;
  sourceSheet: string;
  sourceDataset: DatasetSource;
  badgeTone: CatalogItem['badgeTone'];
}

export interface EdaBenchmarks {
  bigbasket: {
    totalProducts: number;
    meanSalePrice: number;
    meanMarketPrice: number;
    medianSalePrice: number;
    medianMarketPrice: number;
    q25SalePrice: number;
    q25MarketPrice: number;
    q75SalePrice: number;
    q75MarketPrice: number;
    meanRating: number;
    highRatedCount: number;
    quartileSaleToMrpRatio: {
      low: number;
      mid: number;
      high: number;
    };
  };
  jiomart: {
    totalItems: number;
    categoriesCount: number;
    subcategoriesCount: number;
    samplePriceAnchors: Record<string, number>;
  };
}

export interface StoreAtlasPlatformStats {
  avgDiscountPct: number;
  soldBelowMrpPct: number;
  promisedEtaMins: number;
  openAllDay: boolean;
  hoursLabel: string;
  avgStoreSkus: number;
  avgAddressSkus: number;
  storeInStockPct: number;
}

export interface StoreAtlasBenchmarks {
  sampleStoresTotal: number;
  fullDatasetStores: number;
  fullDatasetApps: number;
  fullDatasetCities: number;
  platforms: Record<PlatformId, StoreAtlasPlatformStats>;
}

export const BLINKIT_BENCHMARKS = blinkitBenchmarksRaw as BlinkitBenchmarks;
export const EDA_BENCHMARKS = edaBenchmarksRaw as EdaBenchmarks;
export const ORDER_BENCHMARKS = orderBenchmarksRaw as OrderBenchmarks;
export const PINCODE_DIRECTORY = pincodeDirectoryRaw as PincodeDirectoryEntry[];
export const STORE_ATLAS_BENCHMARKS = storeAtlasBenchmarksRaw as StoreAtlasBenchmarks;

export const CATEGORIES: Category[] = [
  'Dairy & Eggs',
  'Produce',
  'Staples',
  'Beverages',
  'Snacks',
  'Packaged & Meat',
  'Home & Care',
];

export const PLATFORMS: PlatformMeta[] = [
  {
    id: 'blinkit',
    name: 'Blinkit',
    shortName: 'BL',
    color: '#F8CB46',
    badgeTextColor: '#111827',
    deliveryFee: 30,
    freeDeliveryAbove: 199,
    handlingFee: 4,
    smallCartFee: 20,
    smallCartBelow: 99,
    tagline: '24×7 Express • 8m sample',
    dataProvenance: 'Blinkit Tableau + Store Atlas',
  },
  {
    id: 'zepto',
    name: 'Zepto',
    shortName: 'ZP',
    color: '#7B2CBF',
    badgeTextColor: '#FFFFFF',
    deliveryFee: 29,
    freeDeliveryAbove: 199,
    handlingFee: 5,
    smallCartFee: 25,
    smallCartBelow: 99,
    tagline: '24×7 Dark Store • 21.7% avg disc',
    dataProvenance: 'Zepto.xlsx + Products CSV + Store Atlas',
  },
  {
    id: 'instamart',
    name: 'Swiggy Instamart',
    shortName: 'IM',
    color: '#FC8019',
    badgeTextColor: '#FFFFFF',
    deliveryFee: 30,
    freeDeliveryAbove: 199,
    handlingFee: 5,
    smallCartFee: 20,
    smallCartBelow: 99,
    tagline: '24×7 Primary • 20.9% avg disc',
    dataProvenance: 'Store Atlas (20.9% avg disc)',
  },
  {
    id: 'bbnow',
    name: 'BigBasket bbnow',
    shortName: 'BB',
    color: '#689F38',
    badgeTextColor: '#FFFFFF',
    deliveryFee: 25,
    freeDeliveryAbove: 199,
    handlingFee: 3,
    smallCartFee: 20,
    smallCartBelow: 99,
    tagline: '24×7 BB Now • 87.9% in-stock',
    dataProvenance: 'BigBasket EDA + Store Atlas',
  },
  {
    id: 'jiomart',
    name: 'JioMart Express',
    shortName: 'JM',
    color: '#0078AD',
    badgeTextColor: '#FFFFFF',
    deliveryFee: 20,
    freeDeliveryAbove: 199,
    handlingFee: 2,
    smallCartFee: 15,
    smallCartBelow: 99,
    tagline: '06:00–23:00 • 95% below MRP',
    dataProvenance: 'JioMart EDA + Store Atlas',
  },
];

export const PLATFORM_MAP: Record<PlatformId, PlatformMeta> = PLATFORMS.reduce(
  (acc, platform) => {
    acc[platform.id] = platform;
    return acc;
  },
  {} as Record<PlatformId, PlatformMeta>
);

export const PINCODE_PRESETS: PincodePreset[] = [
  {
    pincode: '413512',
    city: 'Latur',
    area: 'Shivaji Nagar',
    state: 'Maharashtra',
    tier: 'Tier-2',
    blinkitTier: 'Tier 3',
    weatherNote: 'Clear • Standard Dispatch',
    hasRainSurge: false,
    baseEtas: {
      blinkit: 19,
      zepto: 26,
      instamart: 22,
      bbnow: 17,
      jiomart: 14,
    },
    surgeFees: {
      blinkit: 0,
      zepto: 0,
      instamart: 0,
      bbnow: 0,
      jiomart: 0,
    },
    priceFactors: {
      blinkit: BLINKIT_BENCHMARKS.tiers['Tier 3'].priceCompetitiveness,
      zepto: 1.0,
      instamart: 1.01,
      bbnow: 0.98,
      jiomart: 0.96,
    },
  },
  {
    pincode: '411001',
    city: 'Pune',
    area: '5, FC Road • Camp',
    state: 'Maharashtra',
    tier: 'Metro',
    blinkitTier: 'Tier 2',
    storeCount: 4,
    observedAvgEta: 21.0,
    weatherNote: 'Light Drizzle • Mild Surge',
    hasRainSurge: true,
    baseEtas: {
      blinkit: 10,
      zepto: 9,
      instamart: 12,
      bbnow: 14,
      jiomart: 19,
    },
    surgeFees: {
      blinkit: 10,
      zepto: 0,
      instamart: 10,
      bbnow: 0,
      jiomart: 0,
    },
    priceFactors: {
      blinkit: BLINKIT_BENCHMARKS.tiers['Tier 2'].priceCompetitiveness,
      zepto: 1.0,
      instamart: 1.0,
      bbnow: 0.99,
      jiomart: 1.01,
    },
  },
  {
    pincode: '400001',
    city: 'Mumbai',
    area: '12B, Marine Drive',
    state: 'Maharashtra',
    tier: 'Metro',
    blinkitTier: 'Tier 1',
    storeCount: 4,
    observedAvgEta: 20.8,
    weatherNote: 'Coastal Rain • Active Surge',
    hasRainSurge: true,
    baseEtas: {
      blinkit: 9,
      zepto: 8,
      instamart: 11,
      bbnow: 15,
      jiomart: 18,
    },
    surgeFees: {
      blinkit: 15,
      zepto: 15,
      instamart: 12,
      bbnow: 10,
      jiomart: 0,
    },
    priceFactors: {
      blinkit: BLINKIT_BENCHMARKS.tiers['Tier 1'].priceCompetitiveness,
      zepto: 1.0,
      instamart: 0.99,
      bbnow: 1.01,
      jiomart: 0.97,
    },
  },
  {
    pincode: '560001',
    city: 'Bengaluru',
    area: '78, MG Road',
    state: 'Karnataka',
    tier: 'Metro',
    blinkitTier: 'Tier 1',
    storeCount: 4,
    observedAvgEta: 20.6,
    weatherNote: 'Peak Evening • High Demand',
    hasRainSurge: true,
    baseEtas: {
      blinkit: 10,
      zepto: 8,
      instamart: 9,
      bbnow: 11,
      jiomart: 20,
    },
    surgeFees: {
      blinkit: 0,
      zepto: 10,
      instamart: 10,
      bbnow: 0,
      jiomart: 0,
    },
    priceFactors: {
      blinkit: BLINKIT_BENCHMARKS.tiers['Tier 1'].priceCompetitiveness,
      zepto: 1.0,
      instamart: 0.98,
      bbnow: 0.97,
      jiomart: 1.02,
    },
  },
  {
    pincode: '110001',
    city: 'New Delhi',
    area: '45, Connaught Place',
    state: 'Delhi',
    tier: 'Metro',
    blinkitTier: 'Tier 1',
    storeCount: 1,
    observedAvgEta: 20.3,
    weatherNote: 'Clear • Express Grid Active',
    hasRainSurge: false,
    baseEtas: {
      blinkit: 7,
      zepto: 10,
      instamart: 12,
      bbnow: 15,
      jiomart: 17,
    },
    surgeFees: {
      blinkit: 0,
      zepto: 0,
      instamart: 0,
      bbnow: 0,
      jiomart: 0,
    },
    priceFactors: {
      blinkit: BLINKIT_BENCHMARKS.tiers['Tier 1'].priceCompetitiveness,
      zepto: 1.0,
      instamart: 1.0,
      bbnow: 0.98,
      jiomart: 0.97,
    },
  },
];

export const MOCK_CATALOG: CatalogItem[] = (catalogDatasetRaw as RawCatalogRow[]).map((row) => ({
  ...row,
  basePrice: row.zeptoPrice,
  isPackagedMrpStrict: row.category !== 'Produce',
  tags: [
    row.name.toLowerCase(),
    row.brand.toLowerCase(),
    row.category.toLowerCase(),
    row.sourceSheet.toLowerCase(),
    row.packSize.toLowerCase(),
  ],
}));

export const CATALOG_ID_SET: Set<string> = new Set(MOCK_CATALOG.map((item) => item.id));

export const DEFAULT_SEEDED_BASKET: Record<string, number> = {
  'mother-dairy-toned-milk-pouch-500-ml': 2,
  'arden-eggs-white-6-pcs': 1,
  'aashirvaad-superior-mp-atta-5-kg': 1,
  'tomato-hybrid-1-kg': 1,
};

export interface BasketPreset {
  id: string;
  label: string;
  subtitle: string;
  items: Record<string, number>;
}

export const BASKET_PRESETS: BasketPreset[] = [
  {
    id: 'morning-essentials',
    label: 'Morning Essentials',
    subtitle: 'Amul Milk, Butter, Eggs & Banana',
    items: {
      'amul-taaza-toned-milk-500ml': 2,
      'amul-butter-pasteurised-100-g': 1,
      'arden-eggs-white-6-pcs': 1,
      'banana-robusta-6-pcs': 1,
    },
  },
  {
    id: 'monthly-staples',
    label: 'Kitchen Restock',
    subtitle: 'Aashirvaad Atta, Fortune Oil, Toor Dal & Rice',
    items: {
      'aashirvaad-superior-mp-atta-5-kg': 1,
      'fortune-sunlite-refined-sunflower-pouch-1-l': 1,
      'popular-essentials-toor-dal-un-polished-1-kg': 1,
      'fortune-biriyani-special-basmati-rice-1-kg': 1,
    },
  },
  {
    id: 'snacks-brew',
    label: 'Chai, Brew & Crunch',
    subtitle: "Taj Mahal Tea, Lay's Masala, Bhujia & Coke",
    items: {
      'taj-mahal-tea-250g': 1,
      'lays-india-s-magic-masala-52g': 2,
      'haldirams-aloo-bhujia-200g': 1,
      'coca-cola-pet-bottle-750ml': 1,
    },
  },
];

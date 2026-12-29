import trainedModelsRaw from '../data/trainedModels.json';
import { Category, PlatformId } from '../data/mockCatalog';

interface TreeSpec {
  cl: number[];
  cr: number[];
  f: number[];
  th: number[];
  v: number[];
}

interface PrepSpec {
  numCols: string[];
  numFill: number[];
  numMean: number[];
  numScale: number[];
  catCols: string[];
  catFill: string[];
  catCategories: string[][];
}

type EstimatorSpec =
  | { type: 'linear'; intercept: number; coef: number[] }
  | { type: 'logistic'; intercept: number; coef: number[] }
  | { type: 'gbr'; init: number; learningRate: number; trees: TreeSpec[] }
  | { type: 'gbc'; initLogOdds: number; learningRate: number; trees: TreeSpec[] }
  | { type: 'rf_reg'; trees: TreeSpec[] }
  | { type: 'rf_clf'; trees: TreeSpec[] };

export interface SerializedModelArtifact {
  modelKind: string;
  preprocessing: PrepSpec;
  estimator: EstimatorSpec;
  baselineMeanSales?: number;
}

export interface TrainedModelReport {
  task: string;
  datasetRows: number;
  uniqueSkus?: number;
  positiveRate?: number;
  splitStrategy: string;
  cleaningNotes: string;
  selectedModel: string;
  comparisons: Array<Record<string, string | number>>;
  testMetrics: Record<string, unknown>;
  slices?: Record<string, Record<string, number>>;
  diagnosticNote?: string;
}

export interface StoreAtlasCalibration {
  totalSampleStores: number;
  appsCovered: number;
  shrinkagePriorWeight: number;
  globalDiscountPct: number;
  globalBelowMrpPct: number;
  globalInStockRate: number;
  cityDiscountDeltas: Record<string, number>;
  platforms: Record<
    PlatformId,
    {
      observedStores: number;
      rawAvgDiscountPct: number | null;
      shrunkDiscountPct: number;
      shrunkBelowMrpPct: number;
      shrunkInStockRate: number;
    }
  >;
}

interface TrainedBundle {
  version: string;
  trainedAt: string;
  models: {
    blinkitDemand: SerializedModelArtifact;
    zeptoDiscount: SerializedModelArtifact;
    zeptoStockout: SerializedModelArtifact;
    orderEta: SerializedModelArtifact;
    orderDiscount: SerializedModelArtifact;
  };
  storeAtlasCalibration: StoreAtlasCalibration;
  evaluation: TrainedModelReport[];
  parityTestVectors: Record<
    string,
    {
      input: Record<string, string | number | null>;
      expected: number;
    }
  >;
}

const BUNDLE = trainedModelsRaw as unknown as TrainedBundle;

export const TRAINED_MODEL_REPORTS = BUNDLE.evaluation;
export const STORE_ATLAS_CALIBRATION = BUNDLE.storeAtlasCalibration;
export const ML_BUNDLE_META = {
  version: BUNDLE.version,
  trainedAt: BUNDLE.trainedAt,
  parityTestVectors: BUNDLE.parityTestVectors,
};

function sigmoid(z: number): number {
  const clamped = Math.max(-40, Math.min(40, z));
  return 1 / (1 + Math.exp(-clamped));
}

function evalTree(tree: TreeSpec, vec: number[]): number {
  let node = 0;
  while (tree.cl[node] !== -1) {
    const featIdx = tree.f[node];
    node = vec[featIdx] <= tree.th[node] ? tree.cl[node] : tree.cr[node];
  }
  return tree.v[node];
}

export function predictFromArtifact(
  artifact: SerializedModelArtifact,
  row: Record<string, string | number | null | undefined>
): number {
  const { preprocessing: prep, estimator: est } = artifact;
  const vec: number[] = [];

  for (let i = 0; i < prep.numCols.length; i += 1) {
    const col = prep.numCols[i];
    const raw = row[col];
    const numVal =
      raw === null || raw === undefined || Number.isNaN(Number(raw))
        ? prep.numFill[i]
        : Number(raw);
    vec.push((numVal - prep.numMean[i]) / prep.numScale[i]);
  }

  for (let i = 0; i < prep.catCols.length; i += 1) {
    const col = prep.catCols[i];
    const raw = row[col];
    const strVal = raw === null || raw === undefined ? prep.catFill[i] : String(raw);
    const cats = prep.catCategories[i];
    for (let j = 0; j < cats.length; j += 1) {
      vec.push(strVal === cats[j] ? 1 : 0);
    }
  }

  if (est.type === 'linear') {
    let sum = est.intercept;
    for (let i = 0; i < est.coef.length; i += 1) {
      sum += est.coef[i] * vec[i];
    }
    return sum;
  }

  if (est.type === 'logistic') {
    let z = est.intercept;
    for (let i = 0; i < est.coef.length; i += 1) {
      z += est.coef[i] * vec[i];
    }
    return sigmoid(z);
  }

  if (est.type === 'gbr') {
    let pred = est.init;
    const lr = est.learningRate;
    for (let i = 0; i < est.trees.length; i += 1) {
      pred += lr * evalTree(est.trees[i], vec);
    }
    return pred;
  }

  if (est.type === 'gbc') {
    let score = est.initLogOdds;
    const lr = est.learningRate;
    for (let i = 0; i < est.trees.length; i += 1) {
      score += lr * evalTree(est.trees[i], vec);
    }
    return sigmoid(score);
  }

  let total = 0;
  for (let i = 0; i < est.trees.length; i += 1) {
    total += evalTree(est.trees[i], vec);
  }
  return total / est.trees.length;
}

/** Cache lightweight SKU-level ML predictions to keep pincode/refresh switches <1ms */
const zeptoDiscountCache = new Map<string, number>();
const zeptoOosCache = new Map<string, number>();
const blinkitDemandCache = new Map<string, number>();

export function predictZeptoDiscountPct(params: {
  cacheKey?: string;
  mrpInr: number;
  weightInGms: number;
  quantity?: number;
  category: Category;
  listedSheetCount?: number;
}): number {
  if (params.cacheKey && zeptoDiscountCache.has(params.cacheKey)) {
    return zeptoDiscountCache.get(params.cacheKey)!;
  }
  const weightClean = Math.max(1, params.weightInGms || 250);
  const pricePer100g = Math.min(2000, (params.mrpInr / weightClean) * 100);
  const pred = predictFromArtifact(BUNDLE.models.zeptoDiscount, {
    mrp_inr: params.mrpInr,
    log_mrp: Math.log1p(Math.max(0, params.mrpInr)),
    weight_clean: weightClean,
    log_weight: Math.log1p(weightClean),
    quantity: params.quantity ?? 1,
    price_per_100g: pricePer100g,
    listed_sheet_count: params.listedSheetCount ?? 1,
    qc_category: params.category,
  });
  const clamped = Math.max(0, Math.min(50, pred));
  if (params.cacheKey) {
    zeptoDiscountCache.set(params.cacheKey, clamped);
  }
  return clamped;
}

/**
 * Returns calibrated stockout probability (rescaling balanced LogisticRegression odds
 * back to empirical dataset base rate ~11.94%).
 */
export function predictZeptoStockoutRisk(params: {
  cacheKey?: string;
  mrpInr: number;
  weightInGms: number;
  discountPct: number;
  category: Category;
  listedSheetCount?: number;
}): number {
  if (params.cacheKey && zeptoOosCache.has(params.cacheKey)) {
    return zeptoOosCache.get(params.cacheKey)!;
  }
  const weightClean = Math.max(1, params.weightInGms || 250);
  const rawBalancedProb = predictFromArtifact(BUNDLE.models.zeptoStockout, {
    mrp_inr: params.mrpInr,
    log_mrp: Math.log1p(Math.max(0, params.mrpInr)),
    weight_clean: weightClean,
    log_weight: Math.log1p(weightClean),
    quantity: 1,
    discountPercent: params.discountPct,
    listed_sheet_count: params.listedSheetCount ?? 1,
    qc_category: params.category,
  });
  // Bayes prior-odds adjustment from 50/50 balanced training weights to empirical ~11.94% base rate
  const p0 = 0.1194;
  const oddsRatio = p0 / (1 - p0);
  const balOdds = Math.min(0.999, Math.max(0.001, rawBalancedProb)) / (1 - Math.min(0.999, Math.max(0.001, rawBalancedProb)));
  const adjProb = (balOdds * oddsRatio) / (1 + balOdds * oddsRatio);
  if (params.cacheKey) {
    zeptoOosCache.set(params.cacheKey, adjProb);
  }
  return adjProb;
}

/**
 * Returns normalized Blinkit outlet demand velocity index (~0.6 to 1.4) trained on 8,523 Blinkit records.
 * High velocity items get tighter hyperlocal price matching; slower tail items preserve wider margin.
 */
export function predictBlinkitVelocityIndex(params: {
  cacheKey?: string;
  mrpInr: number;
  weightInGms: number;
  category: Category;
  blinkitTier: 'Tier 1' | 'Tier 2' | 'Tier 3';
}): number {
  if (params.cacheKey && blinkitDemandCache.has(params.cacheKey)) {
    return blinkitDemandCache.get(params.cacheKey)!;
  }
  const predSales = predictFromArtifact(BUNDLE.models.blinkitDemand, {
    Item_MRP: params.mrpInr,
    Item_Weight: params.weightInGms > 0 ? Math.min(25, params.weightInGms / 1000) : null,
    Item_Visibility_Clean: 0.055,
    Outlet_Age: 16,
    visibility_zero_flag: 0,
    weight_missing_flag: params.weightInGms > 0 ? 0 : 1,
    Item_Fat_Content_Clean: 'Low Fat',
    QC_Category: params.category,
    Outlet_Size_Clean: 'Medium',
    Outlet_Location_Type: params.blinkitTier,
    Outlet_Type: 'Supermarket Type1',
  });
  const baseMean = BUNDLE.models.blinkitDemand.baselineMeanSales ?? 2180;
  const ratio = Math.max(0.45, Math.min(1.65, predSales / baseMean));
  if (params.cacheKey) {
    blinkitDemandCache.set(params.cacheKey, ratio);
  }
  return ratio;
}

export function predictOrderEtaMinutes(params: {
  city: string;
  timeOfDay: 'Morning' | 'Afternoon' | 'Evening';
  categoryName?: string;
  orderHour?: number;
}): number {
  return predictFromArtifact(BUNDLE.models.orderEta, {
    OrderHour: params.orderHour ?? 18,
    DayOfWeek: 3,
    WarehouseCapacity: 15000,
    Quantity: 2,
    UnitPrice: 65,
    StockQuantity: 250,
    SameCity: 1,
    TimeOfDay: params.timeOfDay,
    StoreCity: params.city,
    CategoryName: params.categoryName ?? 'Staples',
    CustomerSegment: 'Frequent Shopper',
  });
}

export function predictOrderDiscountInr(params: {
  quantity: number;
  unitPrice: number;
  city: string;
  customerSegment?: 'Frequent Shopper' | 'High Value' | 'New User' | 'Lapsed';
  categoryName?: string;
}): number {
  const pred = predictFromArtifact(BUNDLE.models.orderDiscount, {
    Quantity: params.quantity,
    UnitPrice: params.unitPrice,
    StockQuantity: 250,
    OrderHour: 18,
    DayOfWeek: 3,
    WarehouseCapacity: 15000,
    CustomerSegment: params.customerSegment ?? 'Frequent Shopper',
    CategoryName: params.categoryName ?? 'Staples',
    StoreCity: params.city,
    PaymentMethodName: 'UPI',
  });
  return Math.max(0, pred);
}

export function verifyParityAgainstPython(): Array<{ key: string; expected: number; actual: number; diff: number }> {
  const results: Array<{ key: string; expected: number; actual: number; diff: number }> = [];
  const entries = Object.entries(BUNDLE.parityTestVectors);
  for (const [key, vec] of entries) {
    const artifact = BUNDLE.models[key as keyof TrainedBundle['models']];
    const actual = predictFromArtifact(artifact, vec.input);
    results.push({
      key,
      expected: vec.expected,
      actual: Number(actual.toFixed(6)),
      diff: Number(Math.abs(actual - vec.expected).toExponential(2)),
    });
  }
  return results;
}

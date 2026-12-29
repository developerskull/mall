# QuickCompare ML Training & Validation Report

Trained on the uploaded datasheets with strict group/chronological splitting, zero target leakage, and 95% bootstrap confidence intervals.

## Blinkit Outlet Demand & Tier Velocity (Regression)
- **Split & Leakage Guard:** GroupShuffleSplit (by Item_Identifier): 64% Train / 16% Val / 20% Test + 5-fold GroupKFold
- **Cleaning & Anomalies:** Canonicalized 5 Item_Fat_Content variants to 2; converted 526 Item_Visibility=0.0 rows to NaN+indicator; flagged 1,463 missing weights & preserved Missing Outlet_Size.
- **Selected Production Model:** `Gradient Boosting`

| model | cv5Rmse | cv5Std | trainRmse | valRmse | valMae | valR2 |
| --- | --- | --- | --- | --- | --- | --- |
| Dummy Mean Baseline | 1700.37 | 26.72 | 1720.07 | 1618.51 | 1296.33 | -0.0032 |
| Ridge Regression | 1127.56 | 14.72 | 1140.99 | 1051.75 | 789.74 | 0.5764 |
| Random Forest | 1084.46 | 13.11 | 1024.98 | 1003.04 | 707.07 | 0.6147 |
| Gradient Boosting | 1075.39 | 13.63 | 1067.63 | 993.47 | 707.45 | 0.622 |

- **Held-out Test Metrics:** `{"testCount": 1692, "rmse": 1095.29, "rmseCi95": [1040.8775, 1149.0301], "mae": 765.84, "r2": 0.5995, "r2Ci95": [0.5706, 0.6247]}`
- **Slice Error Analysis:** `{"Tier 1": {"count": 477, "mae": 675.78, "rmse": 986.11, "meanPred": 1809.5, "meanActual": 1830.8}, "Tier 2": {"count": 553, "mae": 834.31, "rmse": 1133.94, "meanPred": 2281.51, "meanActual": 2455.64}, "Tier 3": {"count": 662, "mae": 773.55, "rmse": 1136.42, "meanPred": 2310.83, "meanActual": 2298.18}}`

## Zepto SKU Discount % Predictor (Regression)
- **Split & Leakage Guard:** Deduplicated (name, mrp, weightInGms); Stratified 70% Train / 15% Val / 15% Test + 5-fold CV
- **Cleaning & Anomalies:** Dropped 1 row with mrp=0 and 1959 cross-sheet duplicate rows to prevent leakage.
- **Selected Production Model:** `Random Forest`

| model | cv5Rmse | cv5Std | trainRmse | valRmse | valMae | valR2 |
| --- | --- | --- | --- | --- | --- | --- |
| Dummy Median Baseline | 8.8 | 1.07 | 8.82 | 9.02 | 6.21 | -0.0672 |
| Ridge Regression | 8.19 | 0.95 | 8.09 | 8.43 | 5.76 | 0.0679 |
| Random Forest | 7.42 | 0.9 | 6.85 | 7.59 | 5.23 | 0.2448 |
| Gradient Boosting | 7.51 | 0.93 | 7.1 | 7.64 | 5.28 | 0.2352 |

- **Held-out Test Metrics:** `{"testCount": 273, "rmse": 8.53, "rmseCi95": [7.0945, 10.1149], "mae": 5.62, "r2": 0.2622, "r2Ci95": [0.1485, 0.3663]}`
- **Slice Error Analysis:** `{"Dairy & Eggs": {"count": 17, "mae": 4.82, "meanPred": 7.35, "meanActual": 6.12}, "Home & Care": {"count": 89, "mae": 5.08, "meanPred": 7.22, "meanActual": 6.19}, "Packaged & Meat": {"count": 55, "mae": 7.85, "meanPred": 8.72, "meanActual": 10.82}, "Produce": {"count": 14, "mae": 1.17, "meanPred": 15.16, "meanActual": 16.0}, "Snacks": {"count": 22, "mae": 9.16, "meanPred": 8.44, "meanActual": 12.14}, "Staples": {"count": 76, "mae": 4.62, "meanPred": 7.32, "meanActual": 6.66}}`

## Zepto SKU Stockout Risk Classifier (Binary Classification)
- **Split & Leakage Guard:** Stratified 70/15/15 on deduplicated SKUs + 5-fold StratifiedKFold
- **Cleaning & Anomalies:** Excluded availableQuantity (1:1 target leak where 0 qty == outOfStock=1).
- **Selected Production Model:** `Logistic Regression`

| model | cv5PrAuc | cv5RocAuc | trainPrAuc | valPrAuc | valRocAuc | valF1At035 |
| --- | --- | --- | --- | --- | --- | --- |
| Dummy Majority Baseline | 0.1197 | 0.5 | 0.1203 | 0.1172 | 0.5 | 0.0 |
| Logistic Regression | 0.3168 | 0.7261 | 0.3004 | 0.3154 | 0.7628 | 0.2718 |
| Random Forest | 0.284 | 0.7183 | 0.4803 | 0.2844 | 0.7189 | 0.2487 |
| Gradient Boosting | 0.317 | 0.7236 | 0.4913 | 0.2714 | 0.7295 | 0.2222 |

- **Held-out Test Metrics:** `{"testCount": 273, "prAuc": 0.2888, "prAucCi95": [0.1715, 0.4772], "rocAuc": 0.6959, "rocAucCi95": [0.5932, 0.7932], "f1At035": 0.2591, "brierScore": 0.2059, "confusionMatrix": [[105, 136], [7, 25]]}`
- **Slice Error Analysis:** `{"Dairy & Eggs": {"count": 17, "actualOosRate": 0.2353, "meanPredProb": 0.6789}, "Home & Care": {"count": 89, "actualOosRate": 0.0674, "meanPredProb": 0.3243}, "Packaged & Meat": {"count": 54, "actualOosRate": 0.0926, "meanPredProb": 0.3774}, "Produce": {"count": 14, "actualOosRate": 0.0714, "meanPredProb": 0.3149}, "Snacks": {"count": 22, "actualOosRate": 0.2727, "meanPredProb": 0.7015}, "Staples": {"count": 77, "actualOosRate": 0.1299, "meanPredProb": 0.458}}`

## Order Basket Discount Model (Chronological Split)
- **Split & Leakage Guard:** Chronological OrderDate split: 588 Train / 126 Val / 127 Test
- **Cleaning & Anomalies:** Excluded post-checkout TotalPrice & OrderStatus to avoid target leakage; quantity acts as primary demand volume driver.
- **Selected Production Model:** `Ridge Regression`

| model | trainRmse | valRmse | valMae | valR2 |
| --- | --- | --- | --- | --- |
| Dummy Mean Baseline | 242.2 | 248.11 | 179.21 | -0.0207 |
| Ridge Regression | 199.4 | 209.95 | 149.81 | 0.2691 |
| Random Forest | 170.99 | 218.14 | 154.23 | 0.211 |
| Gradient Boosting | 169.94 | 221.78 | 155.88 | 0.1845 |

- **Held-out Test Metrics:** `{"testCount": 127, "rmse": 212.23, "rmseCi95": [179.6999, 241.9972], "mae": 157.61, "r2": 0.1618, "r2Ci95": [-0.0827, 0.2694]}`
- **Slice Error Analysis:** `{"Frequent Shopper": {"count": 61, "mae": 143.99, "meanPred": 220.3, "meanActual": 195.24}, "High Value": {"count": 34, "mae": 149.07, "meanPred": 209.55, "meanActual": 133.38}, "Lapsed": {"count": 7, "mae": 239.92, "meanPred": 164.83, "meanActual": 357.47}, "New User": {"count": 25, "mae": 179.4, "meanPred": 279.24, "meanActual": 294.63}}`

## Hyperlocal Order ETA Estimator (Chronological Split)
- **Split & Leakage Guard:** Chronological OrderDate split: 588 Train / 126 Val / 127 Test
- **Cleaning & Anomalies:** Excluded post-hoc/leaky DeliveryDate and OrderStatus; filled StoreCity gaps safely inside train pipeline.
- **Selected Production Model:** `Dummy Mean Baseline`

| model | trainRmse | valRmse | valMae | valR2 |
| --- | --- | --- | --- | --- |
| Dummy Mean Baseline | 6.008 | 5.744 | 4.967 | -0.0027 |
| Ridge Regression | 5.904 | 5.773 | 4.919 | -0.0126 |
| Random Forest | 5.731 | 5.765 | 4.955 | -0.01 |
| Gradient Boosting | 5.834 | 5.777 | 4.967 | -0.0142 |

- **Held-out Test Metrics:** `{"testCount": 127, "rmse": 5.754, "rmseCi95": [5.2544, 6.1989], "mae": 4.873, "r2": -0.0166}`
- **Diagnostic Note:** DeliveryTimeMinutes in order_transactions.csv exhibits near-uniform variance (10-32m, std=5.93m); selecting lowest-validation-RMSE model avoids tree overfitting while Store Atlas supplies empirical platform ETA anchors.

## Store Atlas Empirical Bayes Calibration (36 stores across 21 apps)
- Shrunk prior weight `k = 2.0`, global avg discount `23.74%`, global below-MRP `86.11%`.
```json
{
  "totalSampleStores": 36,
  "appsCovered": 21,
  "shrinkagePriorWeight": 2.0,
  "globalDiscountPct": 23.74,
  "globalBelowMrpPct": 86.11,
  "globalInStockRate": 0.7996,
  "cityDiscountDeltas": {
    "Bengaluru": 0.6,
    "Gurugram": -0.6
  },
  "platforms": {
    "blinkit": {
      "observedStores": 2,
      "rawAvgDiscountPct": 27.75,
      "shrunkDiscountPct": 25.75,
      "shrunkBelowMrpPct": 86.1,
      "shrunkInStockRate": 0.8057
    },
    "zepto": {
      "observedStores": 2,
      "rawAvgDiscountPct": 21.65,
      "shrunkDiscountPct": 22.7,
      "shrunkBelowMrpPct": 85.5,
      "shrunkInStockRate": 0.6196
    },
    "instamart": {
      "observedStores": 2,
      "rawAvgDiscountPct": 20.85,
      "shrunkDiscountPct": 22.3,
      "shrunkBelowMrpPct": 85.95,
      "shrunkInStockRate": 0.7103
    },
    "bbnow": {
      "observedStores": 2,
      "rawAvgDiscountPct": 21.25,
      "shrunkDiscountPct": 22.5,
      "shrunkBelowMrpPct": 83.63,
      "shrunkInStockRate": 0.8344
    },
    "jiomart": {
      "observedStores": 2,
      "rawAvgDiscountPct": 22.2,
      "shrunkDiscountPct": 22.97,
      "shrunkBelowMrpPct": 90.55,
      "shrunkInStockRate": 0.8998
    }
  }
}
```
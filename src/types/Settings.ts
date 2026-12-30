export interface Settings {
  /** Centavos MXN por dólar: 2200 = $22.00. */
  mxnCentsPerUsd: number;
  priceRoundCents: number;
  cutoffDaysBeforeFoc: number;
  pullDiscountPercent: number;
}

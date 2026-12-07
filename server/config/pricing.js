/**
 * Server-side source of truth for pricing.
 * Kept aligned with client/src/content/pricing.ts (₹7,000 inclusive of GST).
 */
export const pricingConfig = {
  planName: 'Billora Lifetime Licence',
  basePrice: 7000,
  currency: 'INR',
  taxes: [], // ₹7,000 inclusive of GST per owner decision
  trialDays: 7,
};

export function calculateOrderTotals() {
  const taxLines = pricingConfig.taxes.map((t) => ({
    label: t.label,
    percent: t.percent,
    amount: Math.round((pricingConfig.basePrice * t.percent) / 100),
  }));
  const totalAmount = pricingConfig.basePrice + taxLines.reduce((sum, t) => sum + t.amount, 0);
  return {
    planName: pricingConfig.planName,
    basePrice: pricingConfig.basePrice,
    taxes: taxLines,
    amount: totalAmount,
    currency: pricingConfig.currency,
  };
}

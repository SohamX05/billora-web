/**
 * Pricing. One plan, one-time payment.
 *
 * The site always DISPLAYS THE FINAL PRICE (base + all taxes).
 * To add GST, add an entry to `taxes`, e.g. { label: 'GST', percent: 18 }.
 * With 18% GST the site shows ₹8,260 automatically.
 * If ₹7,000 already includes tax, leave `taxes` empty.
 */

export type Tax = { label: string; percent: number };

export const pricing = {
  planName: 'Billora Lifetime Licence', // MADE-UP: plan name
  basePrice: 7000, // Confirmed by owner: ₹7,000 one-time
  taxes: [] as Tax[], // e.g. [{ label: 'GST', percent: 18 }]
  billingNote: 'One-time payment. No yearly fees.', // MADE-UP: confirm wording / renewal policy
  trialDays: 7,

  // MADE-UP: list of what the buyer gets. Replace with the real inclusions.
  includes: [
    'Unlimited GST invoices, quotations and credit notes',
    'Stock and item management with barcode support',
    'Customer and supplier ledgers with payment reminders',
    'Daily, monthly and GST reports (GSTR-1, GSTR-3B ready)',
    'Licence for 1 computer (add more devices on request)',
    '1 year of free updates and phone / WhatsApp support',
    'Local backups plus export to Excel and PDF',
  ],
};

export function taxAmounts(base = pricing.basePrice, taxes = pricing.taxes) {
  return taxes.map((t) => ({ ...t, amount: Math.round((base * t.percent) / 100) }));
}

export function finalPrice(base = pricing.basePrice, taxes = pricing.taxes) {
  return base + taxAmounts(base, taxes).reduce((sum, t) => sum + t.amount, 0);
}

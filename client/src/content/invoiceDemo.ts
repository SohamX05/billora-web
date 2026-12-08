import type { InvoiceLine } from '../lib/invoice';

/** MADE-UP: sample shop and items for the hero demo invoice. */
export const demoShop = {
  name: 'Sharma General Store',
  address: 'Main Bazaar, Jaipur, Rajasthan',
  gstin: '08ABCDE1234F1Z5', // MADE-UP: format-valid, not a real business
  invoiceNo: 'Inv #BLR-1042',
  customer: 'Patel Traders',
};

export const demoInitialLines: InvoiceLine[] = [
  { id: 'l1', name: 'Basmati Rice 5kg', qty: 2, rate: 640, discountPct: 0, gstPct: 5 },
  { id: 'l2', name: 'Mustard Oil 1L', qty: 3, rate: 185, discountPct: 0, gstPct: 5 },
];

export const demoIntroExtraLine: InvoiceLine = {
  id: 'l3',
  name: 'Assam Tea Pack',
  qty: 1,
  rate: 153,
  discountPct: 0,
  gstPct: 18,
};

export const demoLines: InvoiceLine[] = [...demoInitialLines, demoIntroExtraLine];

/** Quick-pick GST slabs shown inside the phone bill selector. */
export const gstSuggestions = [0, 5, 12, 18, 28, 40];

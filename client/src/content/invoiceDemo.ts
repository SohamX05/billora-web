import type { InvoiceLine } from '../lib/invoice';

/** MADE-UP: sample shop and items for the hero demo invoice. */
export const demoShop = {
  name: 'Sharma General Store',
  address: 'Main Bazaar, Jaipur, Rajasthan',
  gstin: '08ABCDE1234F1Z5', // MADE-UP: format-valid, not a real business
  invoiceNo: 'INV-0427',
  customer: 'Walk-in customer',
};

export const demoLines: InvoiceLine[] = [
  { id: 'l1', name: 'Basmati Rice 5 kg', qty: 2, rate: 640, discountPct: 5, gstPct: 5 },
  { id: 'l2', name: 'Mustard Oil 1 L', qty: 3, rate: 185, discountPct: 0, gstPct: 5 },
  { id: 'l3', name: 'Detergent 1 kg', qty: 1, rate: 210, discountPct: 0, gstPct: 18 },
];

/** Quick-pick GST rates shown as suggestions. Any number can still be typed. */
export const gstSuggestions = [0, 5, 18, 40];

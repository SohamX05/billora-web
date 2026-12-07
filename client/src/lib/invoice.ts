/** Pure invoice maths used by the hero demo. No UI here, so it is easy to test or reuse. */

export type InvoiceLine = {
  id: string;
  name: string;
  qty: number;
  rate: number; // price per unit, before tax
  discountPct: number; // % off the line amount
  gstPct: number; // any rate the user types
};

export type LineTotals = {
  gross: number;
  discount: number;
  taxable: number;
  gst: number;
  total: number;
};

export type InvoiceTotals = {
  lines: Record<string, LineTotals>;
  gross: number;
  discount: number;
  taxable: number;
  gst: number;
  gstByRate: { rate: number; taxable: number; gst: number }[];
  beforeRounding: number;
  roundOff: number;
  grandTotal: number;
};

const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

/** Clamp anything the user types into a safe number. */
export function safeNumber(value: number, min = 0, max = 1_000_000_000) {
  if (!Number.isFinite(value)) return min;
  return Math.min(Math.max(value, min), max);
}

export function lineTotals(line: InvoiceLine): LineTotals {
  const qty = safeNumber(line.qty);
  const rate = safeNumber(line.rate);
  const discountPct = safeNumber(line.discountPct, 0, 100);
  const gstPct = safeNumber(line.gstPct, 0, 100);

  const gross = round2(qty * rate);
  const discount = round2((gross * discountPct) / 100);
  const taxable = round2(gross - discount);
  const gst = round2((taxable * gstPct) / 100);
  return { gross, discount, taxable, gst, total: round2(taxable + gst) };
}

export function invoiceTotals(lines: InvoiceLine[]): InvoiceTotals {
  const perLine: Record<string, LineTotals> = {};
  const byRate = new Map<number, { taxable: number; gst: number }>();
  let gross = 0;
  let discount = 0;
  let taxable = 0;
  let gst = 0;

  for (const line of lines) {
    const t = lineTotals(line);
    perLine[line.id] = t;
    gross += t.gross;
    discount += t.discount;
    taxable += t.taxable;
    gst += t.gst;
    const rate = safeNumber(line.gstPct, 0, 100);
    const bucket = byRate.get(rate) ?? { taxable: 0, gst: 0 };
    bucket.taxable += t.taxable;
    bucket.gst += t.gst;
    byRate.set(rate, bucket);
  }

  const beforeRounding = round2(taxable + gst);
  const grandTotal = Math.round(beforeRounding);
  return {
    lines: perLine,
    gross: round2(gross),
    discount: round2(discount),
    taxable: round2(taxable),
    gst: round2(gst),
    gstByRate: [...byRate.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([rate, v]) => ({ rate, taxable: round2(v.taxable), gst: round2(v.gst) })),
    beforeRounding,
    roundOff: round2(grandTotal - beforeRounding),
    grandTotal,
  };
}

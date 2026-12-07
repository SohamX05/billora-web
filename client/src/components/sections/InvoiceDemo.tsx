import { useId, useMemo, useState } from 'react';
import { demoLines, demoShop, gstSuggestions } from '../../content/invoiceDemo';
import { invoiceTotals, type InvoiceLine } from '../../lib/invoice';
import { formatAmount, formatINR, rupeesInWords } from '../../lib/format';
import './invoice.css';

/**
 * Live, editable GST invoice used in the hero. Runs entirely in the browser.
 * Visitors can edit item name, qty, rate, discount % and GST % per line,
 * add or remove lines, and reset. Maths lives in lib/invoice.ts.
 */

type Draft = { id: string; name: string; qty: string; rate: string; discountPct: string; gstPct: string };
const MAX_LINES = 8;

const toDraft = (l: InvoiceLine): Draft => ({
  id: l.id,
  name: l.name,
  qty: String(l.qty),
  rate: String(l.rate),
  discountPct: String(l.discountPct),
  gstPct: String(l.gstPct),
});

const num = (s: string) => (s.trim() === '' ? 0 : Number(s));

export function InvoiceDemo() {
  const [drafts, setDrafts] = useState<Draft[]>(() => demoLines.map(toDraft));
  const [counter, setCounter] = useState(demoLines.length + 1);
  const [announce, setAnnounce] = useState('');
  const listId = useId();

  const lines: InvoiceLine[] = useMemo(
    () =>
      drafts.map((d) => ({
        id: d.id,
        name: d.name,
        qty: num(d.qty),
        rate: num(d.rate),
        discountPct: num(d.discountPct),
        gstPct: num(d.gstPct),
      })),
    [drafts],
  );
  const totals = useMemo(() => invoiceTotals(lines), [lines]);

  const update = (id: string, key: keyof Draft, value: string) =>
    setDrafts((ds) => ds.map((d) => (d.id === id ? { ...d, [key]: value } : d)));

  const addLine = () => {
    if (drafts.length >= MAX_LINES) return;
    const id = `n${counter}`;
    setCounter((c) => c + 1);
    setDrafts((ds) => [...ds, { id, name: '', qty: '1', rate: '', discountPct: '0', gstPct: '18' }]);
    setAnnounce('Item added.');
    // focus the new item's name once it renders
    requestAnimationFrame(() => document.getElementById(`${listId}-${id}-name`)?.focus());
  };

  const removeLine = (id: string, name: string) => {
    setDrafts((ds) => ds.filter((d) => d.id !== id));
    setAnnounce(`${name || 'Item'} removed.`);
  };

  const reset = () => {
    setDrafts(demoLines.map(toDraft));
    setAnnounce('Invoice reset to the sample items.');
  };

  const today = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  return (
    <figure className="inv" aria-labelledby={`${listId}-title`}>
      {/* MADE-UP: sample shop details, see content/invoiceDemo.ts */}
      <header className="inv__head">
        <div>
          <p className="inv__doc" id={`${listId}-title`}>
            Tax invoice
          </p>
          <p className="inv__shop">{demoShop.name}</p>
          <p className="inv__meta">{demoShop.address}</p>
          <p className="inv__meta tnum">GSTIN {demoShop.gstin}</p>
        </div>
        <dl className="inv__facts">
          <div>
            <dt>Invoice</dt>
            <dd className="tnum">{demoShop.invoiceNo}</dd>
          </div>
          <div>
            <dt>Date</dt>
            <dd className="tnum">{today}</dd>
          </div>
          <div>
            <dt>Bill to</dt>
            <dd>{demoShop.customer}</dd>
          </div>
        </dl>
      </header>

      <div className="inv__cols" aria-hidden="true">
        <span>Item</span>
        <span>Qty</span>
        <span>Rate</span>
        <span>Disc %</span>
        <span>GST %</span>
        <span className="inv__right">Amount</span>
        <span />
      </div>

      <ul className="inv__lines" aria-label="Invoice items">
        {drafts.map((d, i) => {
          const t = totals.lines[d.id];
          const label = d.name || `item ${i + 1}`;
          return (
            <li key={d.id} className="inv__line">
              <input
                id={`${listId}-${d.id}-name`}
                className="inv__in inv__name"
                value={d.name}
                placeholder="Item name"
                aria-label={`Item ${i + 1} name`}
                maxLength={40}
                onChange={(e) => update(d.id, 'name', e.target.value)}
              />
              <NumberCell label={`Quantity of ${label}`} short="Qty" value={d.qty} onChange={(v) => update(d.id, 'qty', v)} />
              <NumberCell label={`Rate of ${label} in rupees`} short="Rate ₹" value={d.rate} onChange={(v) => update(d.id, 'rate', v)} />
              <NumberCell label={`Discount percent on ${label}`} short="Disc %" value={d.discountPct} max={100} onChange={(v) => update(d.id, 'discountPct', v)} />
              <NumberCell
                label={`GST percent on ${label}`}
                short="GST %"
                value={d.gstPct}
                max={100}
                list={`${listId}-gst`}
                onChange={(v) => update(d.id, 'gstPct', v)}
              />
              <output className="inv__amt tnum" aria-label={`Amount for ${label} including GST`}>
                {formatAmount(t?.total ?? 0)}
              </output>
              <button
                type="button"
                className="inv__remove"
                aria-label={`Remove ${label}`}
                onClick={() => removeLine(d.id, d.name)}
                disabled={drafts.length <= 1}
              >
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </button>
            </li>
          );
        })}
      </ul>
      <datalist id={`${listId}-gst`}>
        {gstSuggestions.map((g) => (
          <option key={g} value={g} />
        ))}
      </datalist>

      <div className="inv__tools">
        <button type="button" className="inv__tool" onClick={addLine} disabled={drafts.length >= MAX_LINES}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
          Add item
        </button>
        <button type="button" className="inv__tool" onClick={reset}>
          Reset
        </button>
      </div>

      <dl className="inv__totals tnum">
        <div>
          <dt>Subtotal</dt>
          <dd>{formatINR(totals.gross)}</dd>
        </div>
        {totals.discount > 0 && (
          <div>
            <dt>Discount</dt>
            <dd>− {formatINR(totals.discount)}</dd>
          </div>
        )}
        <div>
          <dt>Taxable value</dt>
          <dd>{formatINR(totals.taxable)}</dd>
        </div>
        {totals.gstByRate
          .filter((g) => g.rate > 0)
          .map((g) => (
            <div key={g.rate}>
              <dt>
                GST {g.rate}% <span className="inv__on">on {formatINR(g.taxable)}</span>
              </dt>
              <dd>{formatINR(g.gst)}</dd>
            </div>
          ))}
        {totals.roundOff !== 0 && (
          <div>
            <dt>Round off</dt>
            <dd>
              {totals.roundOff > 0 ? '+ ' : '− '}
              {formatINR(Math.abs(totals.roundOff))}
            </dd>
          </div>
        )}
        <div className="inv__grand">
          <dt>Grand total</dt>
          <dd aria-live="polite">{formatINR(totals.grandTotal)}</dd>
        </div>
      </dl>
      <p className="inv__words">{rupeesInWords(totals.grandTotal)}</p>

      <figcaption className="inv__caption">Live demo. Change any number and the GST and total update instantly.</figcaption>
      <p className="visually-hidden" aria-live="polite">
        {announce}
      </p>
    </figure>
  );
}

function NumberCell({
  label,
  short,
  value,
  onChange,
  max,
  list,
}: {
  label: string;
  short: string;
  value: string;
  onChange: (v: string) => void;
  max?: number;
  list?: string;
}) {
  return (
    <span className="inv__cell">
      <span className="inv__mlabel" aria-hidden="true">
        {short}
      </span>
      <input
        className="inv__in inv__num tnum"
        type="number"
        inputMode="decimal"
        min={0}
        max={max}
        step="any"
        value={value}
        list={list}
        aria-label={label}
        onChange={(e) => onChange(e.target.value)}
      />
    </span>
  );
}

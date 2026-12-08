import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { demoInitialLines, demoIntroExtraLine, demoLines, demoShop, gstSuggestions } from '../../content/invoiceDemo';
import { invoiceTotals, type InvoiceLine, type InvoiceTotals } from '../../lib/invoice';
import { formatAmount, formatINR, rupeesInWords } from '../../lib/format';
import './invoice.css';

type Draft = { id: string; name: string; qty: string; rate: string; discountPct: string; gstPct: string };
type DemoStage = 'phone' | 'printer';
type PrinterPhase = 'idle' | 'entering' | 'printing' | 'done' | 'torn';

type PrintedSnapshot = {
  lines: { id: string; name: string; qty: number; gstPct: number; lineTotal: number }[];
  totals: InvoiceTotals;
  timeLabel: string;
};

const MAX_LINES = 6;

const toDraft = (l: InvoiceLine): Draft => ({
  id: l.id,
  name: l.name,
  qty: String(l.qty),
  rate: String(l.rate),
  discountPct: String(l.discountPct),
  gstPct: String(l.gstPct),
});

const num = (s: string) => (s.trim() === '' ? 0 : Number(s));

const buildSnapshot = (lines: InvoiceLine[], totals: InvoiceTotals): PrintedSnapshot => {
  const timeLabel = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  return {
    lines: lines.map((l) => ({
      id: l.id,
      name: l.name.trim() || 'Item',
      qty: num(String(l.qty)),
      gstPct: num(String(l.gstPct)),
      lineTotal: totals.lines[l.id]?.total ?? 0,
    })),
    totals,
    timeLabel,
  };
};

export function InvoiceDemo({ onStatusChange }: { onStatusChange?: (message: string) => void }) {
  const [drafts, setDrafts] = useState<Draft[]>(() => demoInitialLines.map(toDraft));
  const [counter, setCounter] = useState(demoLines.length + 1);
  const [stage, setStage] = useState<DemoStage>('phone');
  const [printerPhase, setPrinterPhase] = useState<PrinterPhase>('idle');
  const [isPressingPrint, setIsPressingPrint] = useState(false);
  const [flashId, setFlashId] = useState<string | null>(null);
  const [printSeq, setPrintSeq] = useState(0);
  const [printed, setPrinted] = useState<PrintedSnapshot>(() => {
    const initialTotals = invoiceTotals(demoLines);
    return buildSnapshot(demoLines, initialTotals);
  });
  const [announce, setAnnounce] = useState('');

  const listId = useId();
  const phoneItemsRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<number[]>([]);
  const mountedRef = useRef(true);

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

  // Keep refs to latest values so scheduled callbacks capture user edits cleanly
  const latestRef = useRef({ lines, totals });
  latestRef.current = { lines, totals };

  const setStatus = useCallback(
    (msg: string) => {
      onStatusChange?.(msg);
    },
    [onStatusChange],
  );

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const after = useCallback((ms: number, fn: () => void) => {
    const id = window.setTimeout(() => {
      if (mountedRef.current) fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const triggerPrintWith = useCallback(
    (snapLines: InvoiceLine[], snapTotals: InvoiceTotals, { fromPhone = true }: { fromPhone?: boolean } = {}) => {
      clearTimers();
      setPrinted(buildSnapshot(snapLines, snapTotals));

      if (fromPhone) {
        setIsPressingPrint(true);
        setStatus('Print clicked! Sliding phone up & waking POS-58…');
      }

      after(fromPhone ? 240 : 0, () => {
        setIsPressingPrint(false);
        setStage('printer');
        setPrinterPhase('entering');
        setPrintSeq((k) => k + 1);

        after(320, () => {
          setPrinterPhase('printing');
          setStatus('POS-58 thermal printer feeding your GST receipt…');

          after(1150, () => {
            setPrinterPhase('done');
            setStatus(`Printed ${formatINR(snapTotals.grandTotal)} receipt! Tap Edit Bill on Phone to try your own.`);
            setAnnounce(`Thermal receipt printed for ${formatINR(snapTotals.grandTotal)}.`);
          });
        });
      });
    },
    [after, clearTimers, setStatus],
  );

  const handlePrintFromPhone = () => {
    triggerPrintWith(lines, totals, { fromPhone: true });
  };

  const handleBackToPhone = () => {
    clearTimers();
    setIsPressingPrint(false);
    setStage('phone');
    setPrinterPhase('idle');
    setStatus('Edit items on the phone, then tap Print Bill!');
  };

  const handleReprint = () => {
    clearTimers();
    setPrinted(buildSnapshot(lines, totals));
    setStage('printer');
    setPrinterPhase('printing');
    setPrintSeq((k) => k + 1);
    setStatus('Reprinting thermal receipt from POS-58…');
    after(1150, () => {
      setPrinterPhase('done');
      setStatus(`Printed ${formatINR(totals.grandTotal)} receipt! Tap Edit Bill on Phone to try your own.`);
    });
  };

  const handleTearOff = () => {
    clearTimers();
    setPrinterPhase('torn');
    after(340, () => {
      setStatus('Receipt torn off. Edit bill on phone or print again.');
    });
  };

  const runOpeningSequence = useCallback(() => {
    clearTimers();
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      const fullLines = demoLines;
      const fullTotals = invoiceTotals(fullLines);
      setDrafts(fullLines.map(toDraft));
      setStage('phone');
      setPrinterPhase('done');
      setPrinted(buildSnapshot(fullLines, fullTotals));
      setStatus('Ready: edit items on the phone and tap Print Bill.');
      return;
    }

    const startDrafts = demoInitialLines.map(toDraft);
    setDrafts(startDrafts);
    setCounter(demoLines.length + 1);
    setFlashId(null);
    setIsPressingPrint(false);
    setStage('phone');
    setPrinterPhase('idle');
    setStatus('Opening demo: adding Assam Tea Pack on phone…');

    after(700, () => {
      const extraDraft = toDraft(demoIntroExtraLine);
      const nextLines = [...demoInitialLines, demoIntroExtraLine];
      const nextTotals = invoiceTotals(nextLines);
      setDrafts((prev) => [...prev.slice(0, 2), extraDraft]);
      setFlashId(extraDraft.id);
      setStatus(`Added ${demoIntroExtraLine.name} (+${demoIntroExtraLine.gstPct}% GST) → ${formatINR(nextTotals.grandTotal)}`);

      after(850, () => {
        triggerPrintWith(nextLines, nextTotals, { fromPhone: true });
      });
    });
  }, [after, clearTimers, setStatus, triggerPrintWith]);

  useEffect(() => {
    mountedRef.current = true;
    runOpeningSequence();
    return () => {
      mountedRef.current = false;
      clearTimers();
    };
  }, [clearTimers, runOpeningSequence]);

  const updateField = (id: string, key: keyof Draft, value: string) =>
    setDrafts((ds) => ds.map((d) => (d.id === id ? { ...d, [key]: value } : d)));

  const addLine = () => {
    if (drafts.length >= MAX_LINES) return;
    const id = `n${counter}`;
    setCounter((c) => c + 1);
    setDrafts((ds) => [...ds, { id, name: 'New Item', qty: '1', rate: '120', discountPct: '0', gstPct: '18' }]);
    setFlashId(id);
    setAnnounce('Item added to phone bill.');
    requestAnimationFrame(() => {
      if (phoneItemsRef.current) {
        phoneItemsRef.current.scrollTop = phoneItemsRef.current.scrollHeight;
      }
      document.getElementById(`${listId}-${id}-name`)?.focus();
    });
  };

  const removeLine = (id: string, name: string) => {
    if (drafts.length <= 1) return;
    setDrafts((ds) => ds.filter((d) => d.id !== id));
    setAnnounce(`${name || 'Item'} removed.`);
  };

  const resetDrafts = () => {
    clearTimers();
    setDrafts(demoLines.map(toDraft));
    setFlashId(null);
    setStatus('Bill reset to sample items. Tap Print Bill to print.');
    setAnnounce('Phone bill reset to sample items.');
  };

  const isBuzzing = printerPhase === 'printing';
  const showPrinterStateText =
    printerPhase === 'printing'
      ? 'Feeding thermal paper…'
      : printerPhase === 'done'
        ? 'Printed! Ready for next bill'
        : printerPhase === 'torn'
          ? 'Ready for next bill'
          : 'Connecting Bluetooth POS-58…';

  return (
    <div className="stage-shell" aria-labelledby={`${listId}-title`}>
      <span id={`${listId}-title`} className="visually-hidden">
        Interactive mobile GST bill and thermal printer demo for {demoShop.name}
      </span>

      {/* Top step pills + Replay button */}
      <div className="stage-tabs">
        <div className="stage-tabs__pills">
          <button
            type="button"
            className={`stage-tab ${stage === 'phone' ? 'stage-tab--active' : ''}`}
            onClick={handleBackToPhone}
          >
            1 · Phone Bill
          </button>
          <span className="stage-tabs__arrow" aria-hidden="true">
            →
          </span>
          <button
            type="button"
            className={`stage-tab ${stage === 'printer' ? 'stage-tab--active' : ''}`}
            onClick={() => {
              if (stage !== 'printer') handlePrintFromPhone();
            }}
          >
            2 · Thermal Printer
          </button>
        </div>

        <button
          type="button"
          className="stage-replay"
          onClick={runOpeningSequence}
          title="Replay opening animation"
        >
          ↻ Replay
        </button>
      </div>

      {/* Overlapping single-stage grid */}
      <div className="stage-stack">
        {/* STAGE 1: PHONE SIMULATOR */}
        <div
          className={`stage-panel ${stage === 'phone' ? 'phone-enter' : 'phone-exit-up'}`}
          aria-hidden={stage !== 'phone'}
        >
          <div className="phone">
            <div className="phone__notch" aria-hidden="true">
              <span className="phone__speaker" />
              <span className="phone__cam" />
            </div>

            <div className="phone__screen">
              <header className="phone__header">
                <div className="phone__store">
                  <div className="phone__badge-row">
                    <span className="phone__live-dot" aria-hidden="true" />
                    <span className="phone__brand">Billora POS</span>
                  </div>
                  <p className="phone__shop">{demoShop.name}</p>
                  <p className="phone__gstin tnum">GSTIN {demoShop.gstin}</p>
                </div>
                <div className="phone__meta">
                  <span className="phone__inv-pill tnum">{demoShop.invoiceNo}</span>
                  <p className="phone__customer">{demoShop.customer}</p>
                </div>
              </header>

              <div className="phone__body">
                <div className="phone__toolbar">
                  <span className="phone__toolbar-label">Editable Bill Items</span>
                  <div className="phone__toolbar-actions">
                    <button
                      type="button"
                      className="phone__mini-btn phone__mini-btn--cobalt"
                      onClick={addLine}
                      disabled={drafts.length >= MAX_LINES}
                    >
                      + Add item
                    </button>
                    <button type="button" className="phone__mini-btn" onClick={resetDrafts}>
                      Reset
                    </button>
                  </div>
                </div>

                <div ref={phoneItemsRef} className="phone__items" role="list" aria-label="Invoice items">
                  {drafts.map((d, idx) => {
                    const lineTotal = totals.lines[d.id]?.total ?? 0;
                    const label = d.name || `item ${idx + 1}`;
                    return (
                      <div
                        key={d.id}
                        role="listitem"
                        className={`phone__item ${flashId === d.id ? 'row-flash' : ''}`}
                      >
                        <div className="phone__item-top">
                          <input
                            id={`${listId}-${d.id}-name`}
                            type="text"
                            className="phone__name-input"
                            value={d.name}
                            placeholder="Item name"
                            aria-label={`Item ${idx + 1} name`}
                            maxLength={32}
                            onChange={(e) => updateField(d.id, 'name', e.target.value)}
                          />
                          <output className="phone__line-amt tnum" aria-label={`Amount for ${label}`}>
                            {formatINR(lineTotal)}
                          </output>
                          <button
                            type="button"
                            className="phone__remove"
                            aria-label={`Remove ${label}`}
                            onClick={() => removeLine(d.id, d.name)}
                            disabled={drafts.length <= 1}
                          >
                            ×
                          </button>
                        </div>

                        <div className="phone__item-grid">
                          <label className="phone__cell">
                            <span>Qty</span>
                            <input
                              type="number"
                              min={0}
                              step="any"
                              inputMode="decimal"
                              value={d.qty}
                              aria-label={`Quantity of ${label}`}
                              onChange={(e) => updateField(d.id, 'qty', e.target.value)}
                            />
                          </label>
                          <label className="phone__cell">
                            <span>Rate ₹</span>
                            <input
                              type="number"
                              min={0}
                              step="any"
                              inputMode="decimal"
                              value={d.rate}
                              aria-label={`Rate of ${label} in rupees`}
                              onChange={(e) => updateField(d.id, 'rate', e.target.value)}
                            />
                          </label>
                          <label className="phone__cell">
                            <span>Disc %</span>
                            <input
                              type="number"
                              min={0}
                              max={100}
                              step="any"
                              inputMode="decimal"
                              value={d.discountPct}
                              aria-label={`Discount percent on ${label}`}
                              onChange={(e) => updateField(d.id, 'discountPct', e.target.value)}
                            />
                          </label>
                          <label className="phone__cell">
                            <span>GST %</span>
                            <select
                              className="phone__gst-select tnum"
                              value={d.gstPct}
                              aria-label={`GST percent on ${label}`}
                              onChange={(e) => updateField(d.id, 'gstPct', e.target.value)}
                            >
                              {gstSuggestions.map((g) => (
                                <option key={g} value={String(g)}>
                                  {g}%
                                </option>
                              ))}
                              {!gstSuggestions.includes(num(d.gstPct)) && (
                                <option value={d.gstPct}>{d.gstPct}%</option>
                              )}
                            </select>
                          </label>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="phone__totals tnum">
                  <div className="phone__total-row">
                    <span>Taxable value</span>
                    <span>{formatINR(totals.taxable)}</span>
                  </div>
                  {totals.discount > 0 && (
                    <div className="phone__total-row">
                      <span>Discount</span>
                      <span>− {formatINR(totals.discount)}</span>
                    </div>
                  )}
                  {totals.gstByRate
                    .filter((g) => g.rate > 0)
                    .map((g) => (
                      <div key={g.rate} className="phone__total-row">
                        <span>GST {g.rate}%</span>
                        <span>{formatINR(g.gst)}</span>
                      </div>
                    ))}
                  {totals.roundOff !== 0 && (
                    <div className="phone__total-row">
                      <span>Round off</span>
                      <span>
                        {totals.roundOff > 0 ? '+ ' : '− '}
                        {formatINR(Math.abs(totals.roundOff))}
                      </span>
                    </div>
                  )}
                  <div className="phone__grand">
                    <span>Grand Total</span>
                    <strong>{formatINR(totals.grandTotal)}</strong>
                  </div>
                  <p className="phone__words">{rupeesInWords(totals.grandTotal)}</p>
                </div>

                <button
                  type="button"
                  className={`phone__print-btn ${isPressingPrint ? 'btn-pressed' : ''}`}
                  onClick={handlePrintFromPhone}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M6 9V3h12v6" />
                    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                    <rect x="6" y="14" width="12" height="8" />
                  </svg>
                  <span>{isPressingPrint ? 'Sending to printer…' : `Print Bill (${formatINR(totals.grandTotal)})`}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* STAGE 2: THERMAL POS PRINTER + LIVE RECEIPT */}
        <div
          className={`stage-panel ${stage === 'printer' ? 'printer-enter' : 'printer-hidden-down'}`}
          aria-hidden={stage !== 'printer'}
        >
          <div className={`printer__signal ${isBuzzing ? 'printer__signal--active' : ''}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M5 12.55a11 11 0 0 1 14.08 0" />
              <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
              <circle cx="12" cy="19.5" r="1.2" fill="currentColor" stroke="none" />
            </svg>
            <span>{isBuzzing ? 'Printing bill…' : 'Bluetooth Thermal POS-58'}</span>
          </div>

          <div className="printer__wrap">
            {isBuzzing && (
              <>
                <svg className="printer__buzz printer__buzz--left" viewBox="0 0 20 40" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
                  <path d="M14 6 Q6 20 14 34" />
                  <path d="M8 11 Q2 20 8 29" />
                </svg>
                <svg className="printer__buzz printer__buzz--right" viewBox="0 0 20 40" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6 Q14 20 6 34" />
                  <path d="M12 11 Q18 20 12 29" />
                </svg>
              </>
            )}

            <div className={`printer__body ${isBuzzing ? 'printer-buzzing' : ''}`}>
              <div className="printer__top">
                <div className="printer__leds" aria-hidden="true">
                  <span className={`printer__led ${isBuzzing ? 'printer__led--busy' : 'printer__led--ready'}`} />
                  <span className="printer__led printer__led--coral" />
                </div>
                <span className="printer__model">BILLORA POS-58</span>
              </div>
              <div className="printer__status-row">
                <span>{showPrinterStateText}</span>
                <span className="tnum">58mm</span>
              </div>
              <div className="printer__slot" aria-hidden="true">
                <div className="printer__slot-inner" />
              </div>
            </div>

            <div className="printer__receipt-clip">
              <div
                key={printSeq}
                className={`printer__receipt ${
                  printerPhase === 'torn'
                    ? 'printer__receipt--torn'
                    : printerPhase === 'printing' || printerPhase === 'done'
                      ? 'printer__receipt--fed'
                      : 'printer__receipt--hidden'
                }`}
              >
                <div className="receipt__paper tnum">
                  <div className="receipt__head">
                    <p className="receipt__shop">{demoShop.name.toUpperCase()}</p>
                    <p className="receipt__meta">GSTIN: {demoShop.gstin}</p>
                    <p className="receipt__meta">
                      {demoShop.invoiceNo} · {printed.timeLabel}
                    </p>
                  </div>

                  <div className="receipt__lines">
                    {printed.lines.map((l) => (
                      <div key={l.id} className="receipt__line">
                        <span className="receipt__line-name">
                          {l.name} ×{l.qty} ({l.gstPct}%)
                        </span>
                        <span className="receipt__line-amt">{formatAmount(l.lineTotal)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="receipt__totals">
                    <div className="receipt__total-row">
                      <span>Taxable</span>
                      <span>{printed.totals.taxable.toFixed(2)}</span>
                    </div>
                    {printed.totals.discount > 0 && (
                      <div className="receipt__total-row">
                        <span>Discount</span>
                        <span>-{printed.totals.discount.toFixed(2)}</span>
                      </div>
                    )}
                    {printed.totals.gstByRate
                      .filter((g) => g.rate > 0)
                      .map((g) => (
                        <div key={g.rate} className="receipt__total-row">
                          <span>GST {g.rate}%</span>
                          <span>{g.gst.toFixed(2)}</span>
                        </div>
                      ))}
                    {printed.totals.roundOff !== 0 && (
                      <div className="receipt__total-row">
                        <span>Round off</span>
                        <span>
                          {printed.totals.roundOff > 0 ? '+' : ''}
                          {printed.totals.roundOff.toFixed(2)}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="receipt__grand">
                    <span>GRAND TOTAL</span>
                    <strong>{formatINR(printed.totals.grandTotal)}</strong>
                  </div>

                  <div className="receipt__foot">
                    <span className={`receipt__stamp ${printerPhase === 'done' ? 'stamp-anim' : ''}`}>
                      GST PRINTED ✓
                    </span>
                    <button type="button" className="receipt__tear" onClick={handleTearOff}>
                      Tear off
                    </button>
                  </div>
                </div>

                <svg className="receipt__zigzag" viewBox="0 0 220 12" preserveAspectRatio="none" aria-hidden="true">
                  <path
                    d="M0 0 H220 V2 L209 11 L198 2 L187 11 L176 2 L165 11 L154 2 L143 11 L132 2 L121 11 L110 2 L99 11 L88 2 L77 11 L66 2 L55 11 L44 2 L33 11 L22 2 L11 11 L0 2 Z"
                    fill="#ffffff"
                    stroke="#161822"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                  <path d="M2 0 H218" stroke="#ffffff" strokeWidth="3" />
                </svg>
              </div>
            </div>
          </div>

          {printerPhase === 'torn' && (
            <p className="printer__empty-hint">Receipt torn off! Go back to the phone to edit items or tap Print Again.</p>
          )}

          <div className="printer__actions">
            <button type="button" className="printer__action-btn printer__action-btn--back" onClick={handleBackToPhone}>
              ← Edit Bill on Phone
            </button>
            <button type="button" className="printer__action-btn printer__action-btn--reprint" onClick={handleReprint}>
              ↻ Print Again
            </button>
          </div>
        </div>
      </div>

      <p className="visually-hidden" aria-live="polite">
        {announce}
      </p>
    </div>
  );
}

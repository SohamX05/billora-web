import type { ReactNode } from 'react';
import './doodle.css';

/**
 * Hand-drawn style line illustrations, drawn for Billora (no emojis, no stock art).
 * Each doodle = a soft peach "fill" shape slightly offset + ink lines on top,
 * like a print where the colour plate is a little off-register.
 * Colours come from --doodle-fill and --doodle-stroke, so dark mode just works.
 */
export type DoodleName =
  | 'invoice'
  | 'boxes'
  | 'barcode'
  | 'ledger'
  | 'chart'
  | 'offline'
  | 'chat'
  | 'shield'
  | 'awning'
  | 'scale'
  | 'briefcase'
  | 'coin'
  | 'calculator'
  | 'download'
  | 'key'
  | 'cart';

const F = ({ d }: { d: string }) => <path className="doodle__fill" d={d} />;

const art: Record<DoodleName, ReactNode> = {
  invoice: (
    <>
      <F d="M17 10h22l10 10v34H17z" />
      <path d="M14 7.5h22.5l10 10.2V51.5H14.2z" />
      <path d="M36.5 7.8v10h9.8" />
      <path d="M20 26h14M20 32.5h20M20 39h11" />
      <path d="M33 42.5h7.5M33 46.5h7.5" />
    </>
  ),
  boxes: (
    <>
      <F d="M14 32h20v20H14zM36 36h16v16H36zM22 14h18v18H22z" />
      <path d="M10.5 30h21.5v21.5H10.5zM34 34h17v17.5H34zM19 12h19.5v18H19z" />
      <path d="M18 30v6l3.3-2 3.2 2v-6M25.5 12v5.5l3-1.8 3.2 1.8V12M40 34v5l2.6-1.6 2.6 1.6v-5" />
    </>
  ),
  barcode: (
    <>
      <F d="M12 18h42v30H12z" />
      <path d="M8.5 15.5h43.2v29.8H8.6z" />
      <path d="M15 21v18M19 21v18M21.5 21v18M26 21v18M30 21v18M33 21v18M37.5 21v18M40 21v18M45 21v18" />
      <path d="M4 30.5h56" strokeDasharray="2 3" />
    </>
  ),
  ledger: (
    <>
      <F d="M16 12h30a4 4 0 0 1 4 4v38H20a4 4 0 0 1-4-4z" />
      <path d="M13 9h30.5a3.5 3.5 0 0 1 3.5 3.5V51H17.2A4.2 4.2 0 0 1 13 46.8z" />
      <path d="M13 46.5A4.4 4.4 0 0 1 17.4 42H47" />
      <path d="M21 18h17M21 24h17M21 30h11" />
      <path d="M40.5 9v13l3-2.4 3 2.4" />
    </>
  ),
  chart: (
    <>
      <F d="M16 34h8v18h-8zM29 26h8v26h-8zM42 16h8v36h-8z" />
      <path d="M8 52.5h49" />
      <path d="M13 31h8v21.5h-8zM26 23h8v29.5h-8zM39 13h8v39.5h-8z" />
      <path d="M10 25c7-3 14-9 21-11.5 5-1.7 9-5 13-8.5" />
      <path d="M39.5 4.5 44.6 5l-.6 5" />
    </>
  ),
  offline: (
    <>
      <F d="M14 26c8-8 28-8 36 0l-4 5c-7-6-21-6-28 0z" />
      <path d="M8.5 24c12.8-11 34.2-11 47 0" />
      <path d="M15.5 31.5c9-7.6 24-7.6 33 0" />
      <path d="M23 38.8c5.3-4 12.7-4 18 0" />
      <circle cx="32" cy="46.5" r="2.4" />
      <path d="M12 10.5 52 53" />
    </>
  ),
  chat: (
    <>
      <F d="M14 14h38a3 3 0 0 1 3 3v24a3 3 0 0 1-3 3H30l-10 9v-9h-6a3 3 0 0 1-3-3V17a3 3 0 0 1 3-3z" />
      <path d="M11 10.5h38.5a3.5 3.5 0 0 1 3.5 3.5v24.5a3.5 3.5 0 0 1-3.5 3.5H27.5l-10 9v-9H11a3.5 3.5 0 0 1-3.5-3.5V14A3.5 3.5 0 0 1 11 10.5z" />
      <path d="M22 18h12l4 4v12H22z" />
      <path d="M26 26h8M26 30h6" />
    </>
  ),
  shield: (
    <>
      <F d="M33 10l18 6v14c0 12-8 20-18 24-10-4-18-12-18-24V16z" />
      <path d="M30 6.5 48.5 13v14.2c0 12.5-8 20.6-18.5 25C19.6 47.8 11.5 39.7 11.5 27.2V13z" />
      <path d="m21.5 29 6 6 11.5-12.5" />
    </>
  ),
  awning: (
    <>
      <F d="M10 16h46l-4 12H14z" />
      <path d="M7 12.5h48.5l-3.5 13H10.5z" />
      <path d="M17 12.7 15 25.5M27 12.7 25.6 25.5M37 12.7 37 25.5M47 12.7 48 25.5" />
      <path d="M10.5 25.5c2 4 6.3 4 8.3 0 2 4 6.3 4 8.3 0 2 4 6.3 4 8.3 0 2 4 6.3 4 8.3 0 2 4 6.3 4 8.3 0" />
      <path d="M12.5 31v22h37V31" />
      <path d="M26 53V39.5h10.5V53" />
      <path d="M5 53.5h52" />
    </>
  ),
  scale: (
    <>
      <F d="M8 34h20c-2 7-18 7-20 0zM38 34h20c-2 7-18 7-20 0z" />
      <path d="M31.5 8v42M20 51.5h23" />
      <path d="M10.5 16.5c7 1 14 1.2 21 0s14-1 21 .2" />
      <path d="M10.5 16.5 5 31.5M10.5 16.5l6 15M52.5 16.7l-5.6 14.8M52.5 16.7l5.8 14.8" />
      <path d="M4.5 31.5h12.5c-1.5 6-11 6-12.5 0zM46.5 31.5H59c-1.5 6-11 6-12.5 0z" />
      <circle cx="31.5" cy="7" r="2" />
    </>
  ),
  briefcase: (
    <>
      <F d="M12 24h42v28H12z" />
      <path d="M8.5 20.5h45v28.8H8.5z" />
      <path d="M24 20.3V15a3 3 0 0 1 3-3h8.2a3 3 0 0 1 3 3v5.3" />
      <path d="M8.5 31c14 5 31 5 45 0" />
      <path d="M28 33.5h6v4.5h-6z" />
    </>
  ),
  coin: (
    <>
      <circle className="doodle__fill" cx="35" cy="35" r="20" />
      <circle cx="31.5" cy="31.5" r="20" />
      <circle cx="31.5" cy="31.5" r="15" strokeDasharray="1.5 3.5" />
      <path d="M25 23h13.5M25 28.5h13.5M28.5 23c6.5 0 6.5 11-1 11h-2.5l10.5 10.5" />
    </>
  ),
  calculator: (
    <>
      <F d="M19 11h30v44H19z" />
      <path d="M15.5 7.5h29.5a2 2 0 0 1 2 2v41.8a2 2 0 0 1-2 2H15.5a2 2 0 0 1-2-2V9.5a2 2 0 0 1 2-2z" />
      <path d="M19.5 13.5h22v8.5h-22z" />
      <path d="M21 29h.5M30 29h.5M39 29h.5M21 36h.5M30 36h.5M39 36h.5M21 43h.5M30 43h.5M39 39v7" />
    </>
  ),
  download: (
    <>
      <F d="M14 40h38v12H14z" />
      <path d="M31 8v31M19 27.5 31 39.5 43 27.5" />
      <path d="M10 38v11.5h42.5V38" />
    </>
  ),
  key: (
    <>
      <circle className="doodle__fill" cx="22" cy="34" r="12" />
      <circle cx="19" cy="31" r="11" />
      <circle cx="16.5" cy="28.5" r="3" />
      <path d="M27 37.5 50.5 54M42 48.5l4.5-5.5M47 52l3.5-4" />
    </>
  ),
  cart: (
    <>
      <F d="M18 20h36l-5 20H23z" />
      <path d="M5 9.5h8.5l7.5 32h27.5" />
      <path d="M15 17h37.5L48 35.5H19" />
      <circle cx="24" cy="49" r="3.3" />
      <circle cx="45" cy="49" r="3.3" />
    </>
  ),
};

export function Doodle({ name, className = '', title }: { name: DoodleName; className?: string; title?: string }) {
  return (
    <svg
      className={`doodle ${className}`}
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {art[name]}
    </svg>
  );
}

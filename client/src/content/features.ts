import type { DoodleName } from '../components/doodles/Doodle';

/**
 * MADE-UP: the whole features list is invented, based on what typical
 * Indian billing software offers. Replace with Billora's real features.
 * `doodle` picks an illustration from components/doodles/Doodle.tsx.
 */
export type Feature = { title: string; body: string; doodle: DoodleName };

export const features: Feature[] = [
  {
    title: 'GST invoices in seconds',
    body: 'Pick items, the GST is worked out for you. Print on A4, A5 or a thermal receipt printer.',
    doodle: 'invoice',
  },
  {
    title: 'Stock that counts itself',
    body: 'Every sale and purchase updates stock. Get a nudge before your best sellers run out.',
    doodle: 'boxes',
  },
  {
    title: 'Barcode billing',
    body: 'Scan with any USB scanner, or print your own barcode labels for loose items.',
    doodle: 'barcode',
  },
  {
    title: 'Know who owes you',
    body: 'Customer ledgers show every pending payment. Send a reminder with one click.',
    doodle: 'ledger',
  },
  {
    title: 'GST reports, ready to file',
    body: 'GSTR-1 and GSTR-3B summaries your CA can use directly, plus sales and profit reports.',
    doodle: 'chart',
  },
  {
    title: 'Works without internet',
    body: 'Bill at the counter even when the connection drops. Your data stays on your computer.',
    doodle: 'offline',
  },
  {
    title: 'Share bills on WhatsApp',
    body: 'Send a PDF invoice to your customer’s phone instead of printing paper.',
    doodle: 'chat',
  },
  {
    title: 'Safe backups',
    body: 'Automatic daily backups to a pen drive or folder of your choice. Restore in minutes.',
    doodle: 'shield',
  },
];

/** MADE-UP: who the product is for. Edit freely. */
export const audiences: { title: string; body: string; doodle: DoodleName }[] = [
  {
    title: 'Shops and retail counters',
    body: 'Kirana, medical, hardware, garments, electronics. Fast billing when the queue is long.',
    doodle: 'awning',
  },
  {
    title: 'Wholesalers and distributors',
    body: 'Bulk rates, credit customers and e-way bill details in one place.',
    doodle: 'scale',
  },
  {
    title: 'Small businesses and services',
    body: 'Freelancers, workshops and service centres that need clean GST invoices.',
    doodle: 'briefcase',
  },
];

/** The 3-step journey. This IS a sequence, so it is numbered on the page. */
export const steps = [
  { title: 'Download', body: 'Get Billora for your device. Setup takes about two minutes.' }, // MADE-UP: setup time
  { title: 'Try it free for 7 days', body: 'Every feature unlocked. No card needed to start.' },
  { title: 'Buy once, keep billing', body: 'Pay one time and your licence is activated on the same computer.' }, // MADE-UP: activation flow
];

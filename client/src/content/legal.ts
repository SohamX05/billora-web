import { company } from './site';

/**
 * MADE-UP: ALL legal text below is a placeholder written by the designer.
 * It is NOT legal advice. Have a lawyer write the real policies before launch
 * (payment gateways such as Razorpay require these pages to be live).
 */
export type LegalDoc = {
  slug: 'privacy' | 'terms' | 'refund';
  title: string;
  updated: string;
  sections: { heading: string; body: string }[];
};

export const legalDocs: Record<LegalDoc['slug'], LegalDoc> = {
  privacy: {
    slug: 'privacy',
    title: 'Privacy policy',
    updated: 'Placeholder date',
    sections: [
      { heading: 'What we collect', body: 'Placeholder. Describe the details collected at trial sign-up and purchase (name, email, phone, business name, state, GSTIN) and why.' },
      { heading: 'How we use it', body: 'Placeholder. For example: to activate your trial or licence, send invoices and offer support.' },
      { heading: 'Your billing data', body: 'Placeholder. Explain whether invoices made inside the Billora app stay on the customer’s computer or are synced to a server.' },
      { heading: 'Contact', body: `Placeholder. Write to ${company.supportEmail} with privacy questions.` },
    ],
  },
  terms: {
    slug: 'terms',
    title: 'Terms of use',
    updated: 'Placeholder date',
    sections: [
      { heading: 'Licence', body: 'Placeholder. State what the one-time licence covers: number of devices, duration of updates and support.' },
      { heading: 'Free trial', body: 'Placeholder. One 7-day trial per business. Explain what happens when it ends.' },
      { heading: 'Acceptable use', body: 'Placeholder.' },
      { heading: 'Governing law', body: 'Placeholder. For example, courts in your city, India.' },
    ],
  },
  refund: {
    slug: 'refund',
    title: 'Refund and cancellation policy',
    updated: 'Placeholder date',
    sections: [
      { heading: 'Refund window', body: 'Placeholder. Say whether refunds are offered and within how many days of purchase.' },
      { heading: 'How to request', body: `Placeholder. Email ${company.supportEmail} with your order number.` },
      { heading: 'Processing time', body: 'Placeholder. For example, 5–7 working days to the original payment method.' },
    ],
  },
};

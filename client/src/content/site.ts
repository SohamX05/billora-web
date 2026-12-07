/**
 * Site-wide content: brand, company details, navigation.
 *
 * Search tags used across the project:
 *   MADE-UP:        invented text/data. Replace with real information.
 *   DEMO-ONLY:      looks like it works but does nothing real yet.
 *   TODO(backend):  where an API call needs to be connected.
 */

export const brand = {
  name: 'Billora',
  // MADE-UP: tagline chosen by the designer. Change freely.
  tagline: 'Bills in seconds. Books in order.',
  // MADE-UP: short description used in hero and footer.
  description:
    'GST billing software for shops, wholesalers and small businesses across India. Make invoices, track stock and see who owes you, without an accountant at your elbow.',
};

// MADE-UP: every value below is a placeholder. Replace with real company details.
export const company = {
  legalName: 'Billora Technologies (placeholder)',
  addressLines: ['Placeholder address line 1', 'City, State – 000000', 'India'],
  supportEmail: 'support@example.com',
  salesEmail: 'sales@example.com',
  phoneDisplay: '+91 00000 00000',
  phoneHref: 'tel:+910000000000',
  // Digits only, with country code, for https://wa.me/<number>
  whatsappNumber: '910000000000',
  whatsappMessage: 'Hi, I would like to know more about Billora.',
  gstin: '00XXXXX0000X0XX',
  supportHours: 'Mon–Sat, 10 am to 7 pm IST',
};

export type NavLink = { label: string; href: string };

/** Links in the top bar. All scroll within the single home page. */
export const navLinks: NavLink[] = [
  { label: 'Features', href: '/#features' },
  { label: 'How it works', href: '/#how-it-works' },
  { label: 'Pricing', href: '/#pricing' },
  { label: 'FAQ', href: '/#faq' },
];

export const footerLinks: { heading: string; links: NavLink[] }[] = [
  {
    heading: 'Product',
    links: [
      { label: 'Features', href: '/#features' },
      { label: 'Pricing', href: '/#pricing' },
      { label: 'Start free trial', href: '/#trial' },
      { label: 'Buy licence', href: '/#buy' },
    ],
  },
  {
    heading: 'Help',
    links: [
      { label: 'FAQ', href: '/#faq' },
      { label: 'Log in', href: '/#login' },
      // MADE-UP: no contact page exists yet; this opens the mail app.
      { label: 'Email support', href: `mailto:${company.supportEmail}` },
    ],
  },
  {
    heading: 'Legal',
    links: [
      { label: 'Privacy policy', href: '/privacy' },
      { label: 'Terms of use', href: '/terms' },
      { label: 'Refund policy', href: '/refund' },
    ],
  },
];

import { company } from '../../content/site';

/**
 * Floating chat button. Opens WhatsApp with a pre-filled message.
 * MADE-UP: the number in content/site.ts is a placeholder.
 * (Uses a generic chat icon; swap in the official WhatsApp icon if brand rules allow.)
 */
export function WhatsAppButton() {
  const href = `https://wa.me/${company.whatsappNumber}?text=${encodeURIComponent(company.whatsappMessage)}`;
  return (
    <a className="wa-btn" href={href} target="_blank" rel="noopener noreferrer">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 19.5 5.3 15.6A8 8 0 1 1 8.6 18.7z" />
        <path d="M9 9.5c.3 2.3 2.2 4.4 4.6 5l1.2-1.3 1.7.8" />
      </svg>
      <span>Chat with us</span>
    </a>
  );
}

import { brand } from '../../content/site';

/** Concept 3 Logo mark + wordmark. */
export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`logo ${className}`}>
      <svg className="logo__mark" viewBox="0 0 34 34" aria-hidden="true">
        <rect x="2" y="2" width="30" height="30" rx="9" fill="var(--accent)" stroke="var(--line-strong)" strokeWidth="2.4" />
        <path
          d="M11.5 9h8a4.5 4.5 0 0 1 1.7 8.6 4.9 4.9 0 0 1-1.7 8.4h-8z M11.5 17.5h7.8"
          fill="none"
          stroke="var(--on-accent)"
          strokeWidth="2.6"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>
      <span className="logo__word">{brand.name}</span>
    </span>
  );
}

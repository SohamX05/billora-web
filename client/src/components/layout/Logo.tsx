import { brand } from '../../content/site';

/** MADE-UP: placeholder logo (mark + wordmark). Replace with the real logo when ready. */
export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`logo ${className}`}>
      <svg className="logo__mark" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="9" fill="var(--accent)" />
        <path
          d="M10.5 7.5h8a4.8 4.8 0 0 1 1.9 9.2 5.2 5.2 0 0 1-1.9 8.8h-8z M10.5 16.2h8"
          fill="none"
          stroke="var(--bg)"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
      </svg>
      <span className="logo__word">{brand.name}</span>
    </span>
  );
}

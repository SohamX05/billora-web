import type { ReactNode } from 'react';

/** Visible notice for anything that is a demo or placeholder. Search: DEMO-ONLY */
export function DemoNote({ children, title = 'Demo' }: { children: ReactNode; title?: string }) {
  return (
    <div className="demo-note" role="note">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" />
        <path d="M12 7.5v5.5M12 16.4v.1" />
      </svg>
      <p>
        <strong>{title}:</strong> {children}
      </p>
    </div>
  );
}

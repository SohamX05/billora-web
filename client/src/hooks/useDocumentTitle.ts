import { useEffect } from 'react';

const DEFAULT = 'Billora – GST billing software for shops and small businesses';

/** Sets the browser tab title for a page. */
export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} – Billora` : DEFAULT;
  }, [title]);
}

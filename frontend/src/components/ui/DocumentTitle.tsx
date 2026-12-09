import { useEffect } from 'react';

const SITE = 'Gaeilge le Gwen';

/** Sets the browser tab title for the current page. */
export function DocumentTitle({ title }: { title?: string }) {
  useEffect(() => {
    document.title = title ? `${title} · ${SITE}` : SITE;
  }, [title]);
  return null;
}

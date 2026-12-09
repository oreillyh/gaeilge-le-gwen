import type { ReactNode } from 'react';

/** Small rounded label, e.g. a vocabulary word or a count. */
export function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-3 py-1 text-sm">
      {children}
    </span>
  );
}

import type { ReactNode } from 'react';

/** Something went wrong, and what to do about it. */
export function ErrorMessage({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="border-l-4 border-danger py-1 pl-3 font-medium text-danger">
      {children}
    </p>
  );
}

export function Loading({ label = 'Loading' }: { label?: string }) {
  return (
    <p role="status" className="py-6 text-ink-soft">
      {label}…
    </p>
  );
}

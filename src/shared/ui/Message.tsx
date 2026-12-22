import type { ReactNode } from 'react';

/** Something went wrong, and what to do about it. */
export function ErrorMessage({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="max-w-120 font-semibold text-red-pen">
      {children}
    </p>
  );
}

export function Loading({ label = 'Loading' }: { label?: string }) {
  return (
    <p role="status" className="py-4">
      {label}…
    </p>
  );
}

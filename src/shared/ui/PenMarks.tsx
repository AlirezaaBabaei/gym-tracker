import { cn } from '@/shared/lib/cn';

type PenMarkProps = { className?: string };

/** A tick drawn in pen, in the current text colour. */
export function PenTick({ className }: PenMarkProps) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={cn('size-6', className)}>
      <path
        d="M6 22Q12 26 15 33 22 14 36 5"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** A loose ring in red pen around whatever it is placed over. The parent must be `relative`. */
export function RecordRing({ className }: PenMarkProps) {
  return (
    <svg
      viewBox="0 0 96 52"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cn('pointer-events-none absolute text-red-pen', className)}
    >
      <path
        d="M14 30C8 8 82 2 90 24 94 48 20 52 12 32 10 24 20 12 40 8"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

import { cn } from '@/shared/lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'quiet' | 'danger';

const base =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-sm px-4 text-base font-semibold ' +
  'disabled:cursor-not-allowed disabled:opacity-50';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-mark text-on-mark enabled:hover:brightness-95',
  secondary: 'border border-field hover:border-ink',
  quiet: 'px-2 text-ink-soft underline-offset-4 hover:text-ink hover:underline',
  danger: 'border border-danger text-danger hover:bg-danger hover:text-floor',
};

/** Shared by Button and by links that should look like one. */
export function buttonStyles(variant: ButtonVariant = 'secondary', className?: string): string {
  return cn(base, variants[variant], className);
}

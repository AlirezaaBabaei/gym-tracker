import { cn } from '@/shared/lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'quiet' | 'danger';

const base =
  'inline-flex min-h-8 items-center justify-center px-3 font-semibold disabled:cursor-not-allowed disabled:opacity-50';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-cover text-on-cover enabled:hover:underline underline-offset-4',
  secondary: 'border-[1.5px] border-pen bg-box text-pen hover:underline underline-offset-4',
  quiet: 'px-1 text-print underline underline-offset-4 hover:decoration-2',
  danger: 'border-[1.5px] border-red-pen bg-box text-red-pen hover:underline underline-offset-4',
};

/** Shared by Button and by links that should look like one. */
export function buttonStyles(variant: ButtonVariant = 'secondary', className?: string): string {
  return cn(base, variants[variant], className);
}

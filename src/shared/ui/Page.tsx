import type { ReactNode } from 'react';
import { Link } from 'react-router';

type PageProps = {
  title: string;
  back?: { to: string; label: string };
  actions?: ReactNode;
  children: ReactNode;
};

export function Page({ title, back, actions, children }: PageProps) {
  return (
    <div className="px-4 pt-4 pb-10 md:px-10 md:pt-8">
      <title>{`${title} · Gym Tracker`}</title>
      {back && (
        <Link
          to={back.to}
          className="inline-flex min-h-11 items-center font-medium text-ink-soft underline underline-offset-4 hover:text-ink"
        >
          {back.label}
        </Link>
      )}
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl leading-none md:text-5xl">{title}</h1>
        {actions}
      </header>
      {children}
    </div>
  );
}

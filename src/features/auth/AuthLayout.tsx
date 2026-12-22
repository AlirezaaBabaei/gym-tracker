import type { ReactNode } from 'react';

export function AuthLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="mx-auto grid min-h-dvh max-w-sm content-center gap-6 px-4 py-10">
      <title>{`${title} · Gym Tracker`}</title>
      <header>
        <p className="text-lg font-semibold condensed">Gym Tracker</p>
        <h1 className="text-4xl">{title}</h1>
      </header>
      {children}
    </main>
  );
}

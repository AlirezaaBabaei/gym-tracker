import type { ReactNode } from 'react';

export function AuthLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="mx-auto grid max-w-68 gap-4 px-2 pt-16 pb-8">
      <title>{`${title} · Gym Tracker`}</title>
      <header>
        <p className="font-semibold">Gym Tracker</p>
        <h1>{title}</h1>
      </header>
      {children}
    </main>
  );
}

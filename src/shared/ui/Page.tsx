import type { ReactNode } from 'react';
import { Link } from 'react-router';

type PageProps = {
  title: string;
  back?: { to: string; label: string };
  children: ReactNode;
};

/** Content starts right of the margin line. Use `outdentStyles` to write in the margin. */
export function Page({ title, back, children }: PageProps) {
  return (
    <div className="pr-2 pb-12 pl-10 md:pr-8">
      <title>{`${title} · Gym Tracker`}</title>
      <div className="flex h-8 items-end">
        {back && (
          <Link to={back.to} className="underline underline-offset-4 hover:decoration-2">
            {back.label}
          </Link>
        )}
      </div>
      <h1 className="mb-4 max-w-160 break-words">{title}</h1>
      {children}
    </div>
  );
}

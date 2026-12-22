import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router';
import { useDraft } from '@/features/workouts/draftContext';
import { cn } from '@/shared/lib/cn';

const NAV_ITEMS = [
  { to: '/', label: 'Train' },
  { to: '/history', label: 'History' },
  { to: '/exercises', label: 'Exercises' },
  { to: '/settings', label: 'Settings' },
];

/** A bar along the bottom on phones, a column on the left on wider screens. */
export function AppLayout() {
  const { pathname } = useLocation();
  const { draft } = useDraft();
  const showResume = draft !== null && pathname !== '/workout' && pathname !== '/';

  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <main className="min-w-0 flex-1 md:order-last">
        <Outlet />
      </main>
      <div className="sticky bottom-0 border-t border-ink bg-floor pb-safe md:top-0 md:h-dvh md:w-52 md:shrink-0 md:border-t-0 md:border-r md:px-4 md:py-8">
        <p className="mb-6 hidden px-3 text-xl font-bold condensed md:block">Gym Tracker</p>
        {showResume && (
          <Link
            to="/workout"
            className="flex min-h-12 items-center justify-between gap-3 bg-mark px-4 text-on-mark md:mb-4 md:rounded-sm md:px-3"
          >
            <span className="truncate text-lg font-semibold condensed">{draft.name}</span>
            <span className="text-sm font-semibold">Continue</span>
          </Link>
        )}
        <nav aria-label="Main">
          <ul className="grid grid-cols-4 md:grid-cols-1 md:gap-1">
            {NAV_ITEMS.map(({ to, label }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={to === '/'}
                  className={({ isActive }) => {
                    const current = isActive || (to === '/' && pathname === '/workout');
                    return cn(
                      'flex h-14 items-center justify-center border-t-4 text-sm md:h-11 md:justify-start md:border-t-0 md:border-l-4 md:px-3 md:text-base',
                      current
                        ? 'border-ink font-bold'
                        : 'border-transparent font-medium text-ink-soft hover:text-ink',
                    );
                  }}
                >
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <ScrollRestoration />
    </div>
  );
}

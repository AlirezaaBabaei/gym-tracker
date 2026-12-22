import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router';
import { useDraft } from '@/features/workouts/draftContext';
import { cn } from '@/shared/lib/cn';

const NAV_ITEMS = [
  { to: '/', label: 'Train' },
  { to: '/history', label: 'History' },
  { to: '/exercises', label: 'Exercises' },
  { to: '/settings', label: 'Settings' },
];

/**
 * A page of the notebook next to its cover. On phones the cover is a bar along
 * the bottom, and it makes way for the workout page's own buttons.
 */
export function AppLayout() {
  const { pathname } = useLocation();
  const { draft } = useDraft();
  const isLogging = draft !== null && pathname === '/workout';
  const showResume = draft !== null && pathname !== '/workout' && pathname !== '/';

  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <main className="relative min-w-0 flex-1 md:order-last">
        <div aria-hidden="true" className="absolute inset-y-0 left-8 w-[1.5px] bg-margin-line" />
        <div className="relative">
          <Outlet />
        </div>
      </main>
      <div
        className={cn(
          'sticky bottom-0 bg-cover pb-safe text-on-cover md:top-0 md:h-dvh md:w-32 md:shrink-0 md:pt-8 md:pl-2',
          isLogging && 'max-md:hidden',
        )}
      >
        <p className="mr-2 mb-4 hidden h-12 items-center justify-center bg-box font-pen text-line text-pen md:flex">
          Gym Tracker
        </p>
        {showResume && (
          <Link
            to="/workout"
            className="flex h-8 items-center justify-between gap-2 border-b border-on-cover/30 px-2 underline-offset-4 hover:underline md:mr-2 md:mb-4 md:h-auto md:flex-col md:items-start md:gap-0 md:border-0"
          >
            <span className="max-w-full truncate font-pen text-line">{draft.name}</span>
            <span className="font-semibold">Continue</span>
          </Link>
        )}
        <nav aria-label="Main">
          <ul className="grid grid-cols-4 md:grid-cols-1">
            {NAV_ITEMS.map(({ to, label }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={to === '/'}
                  className={({ isActive }) =>
                    cn(
                      'mb-1 flex h-8 items-center justify-center text-sm font-semibold underline-offset-4 outline-offset-[-4px] outline-current! hover:underline md:mb-0 md:justify-start md:px-2 md:text-base',
                      (isActive || (to === '/' && pathname === '/workout')) && 'bg-paper text-pen',
                    )
                  }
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

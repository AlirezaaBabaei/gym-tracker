import type { Workout } from '@/features/workouts/workout';
import { cn } from '@/shared/lib/cn';
import { isSameDay, weekOf } from '@/shared/lib/dates';

const weekday = new Intl.DateTimeFormat('en-GB', { weekday: 'short' });
const fullDay = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric' });

/** This week at a glance: days with a workout are marked like a finished set. */
export function WeekStrip({ workouts }: { workouts: Workout[] }) {
  const today = new Date();
  return (
    <ol className="grid grid-cols-7 gap-1">
      {weekOf(today).map((day) => {
        const trained = workouts.some((workout) => isSameDay(new Date(workout.startedAt), day));
        const isToday = isSameDay(day, today);
        return (
          <li
            key={day.toISOString()}
            aria-label={`${fullDay.format(day)}${isToday ? ', today' : ''}: ${trained ? 'trained' : 'no workout'}`}
            aria-current={isToday ? 'date' : undefined}
            className={cn(
              'flex h-16 flex-col items-center justify-center rounded-sm border',
              trained ? 'bg-mark text-on-mark' : 'text-ink-soft',
              isToday ? 'border-ink' : trained ? 'border-transparent' : 'border-rule',
            )}
          >
            <span className="text-xs">{weekday.format(day)}</span>
            <span className="text-2xl leading-none font-bold condensed">{day.getDate()}</span>
          </li>
        );
      })}
    </ol>
  );
}

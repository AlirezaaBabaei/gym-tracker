import type { Workout } from '@/features/workouts/workout';
import { cn } from '@/shared/lib/cn';
import { isSameDay, weekOf } from '@/shared/lib/dates';
import { PenTick } from '@/shared/ui/PenMarks';

const weekday = new Intl.DateTimeFormat('en-GB', { weekday: 'short' });
const fullDay = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric' });

/** This week as a row of boxes, ticked in pen on the days with a workout. */
export function WeekStrip({ workouts }: { workouts: Workout[] }) {
  const today = new Date();
  return (
    <ol className="grid max-w-100 grid-cols-7">
      {weekOf(today).map((day) => {
        const trained = workouts.some((workout) => isSameDay(new Date(workout.startedAt), day));
        const isToday = isSameDay(day, today);
        return (
          <li
            key={day.toISOString()}
            aria-label={`${fullDay.format(day)}${isToday ? ', today' : ''}: ${trained ? 'trained' : 'no workout'}`}
            aria-current={isToday ? 'date' : undefined}
            className="grid justify-items-center"
          >
            <span className={cn('text-sm', isToday && 'font-bold text-pen')}>
              {weekday.format(day)}
            </span>
            <span
              className={cn(
                'relative grid h-8 w-[calc(100%-6px)] place-items-center bg-box font-pen text-line',
                isToday ? 'border-[2.5px] border-pen' : 'border border-pencil/60',
                trained ? 'text-pen' : 'text-print',
              )}
            >
              {day.getDate()}
              {trained && <PenTick className="absolute -top-2 -right-1 size-7 text-pen" />}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

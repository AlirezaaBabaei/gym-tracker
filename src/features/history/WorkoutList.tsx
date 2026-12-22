import { Link } from 'react-router';
import { countSets, type Workout } from '@/features/workouts/workout';
import { formatDay } from '@/shared/lib/dates';

export function WorkoutList({ workouts }: { workouts: Workout[] }) {
  return (
    <ul className="border-t border-rule">
      {workouts.map((workout) => {
        const sets = countSets(workout);
        return (
          <li key={workout.id} className="border-b border-rule">
            <Link to={`/history/${workout.id}`} className="block py-3 hover:bg-sheet">
              <span className="flex items-baseline justify-between gap-4">
                <span className="text-xl font-semibold condensed">{workout.name}</span>
                <span className="shrink-0 text-sm text-ink-soft">
                  {formatDay(workout.startedAt)}
                </span>
              </span>
              <span className="line-clamp-2 text-sm text-ink-soft">
                {sets} {sets === 1 ? 'set' : 'sets'}:{' '}
                {workout.exercises.map((exercise) => exercise.exerciseName).join(', ')}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

import { Link } from 'react-router';
import { countSets, type Workout } from '@/features/workouts/workout';
import { formatDay, formatDayNumber } from '@/shared/lib/dates';
import { marginRowStyles } from '@/shared/ui/marginStyles';

/** One entry per workout, with its day of the month written in the margin. */
export function WorkoutList({ workouts }: { workouts: Workout[] }) {
  return (
    <ul className="max-w-160">
      {workouts.map((workout) => {
        const sets = countSets(workout);
        return (
          <li key={workout.id} className="mb-4">
            <Link to={`/history/${workout.id}`} className={`${marginRowStyles} group`}>
              <span aria-hidden="true" className="text-center font-pen text-line text-pen">
                {formatDayNumber(workout.startedAt)}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-pen text-line text-pen decoration-[1.5px] underline-offset-4 group-hover:underline">
                  {workout.name}
                </span>
                <span className="block text-sm">
                  {formatDay(workout.startedAt)}, {sets} {sets === 1 ? 'set' : 'sets'}
                </span>
                <span className="block truncate text-sm">
                  {workout.exercises.map((exercise) => exercise.exerciseName).join(', ')}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

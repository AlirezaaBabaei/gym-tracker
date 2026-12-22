import { useWorkouts } from '@/features/workouts/useWorkouts';
import type { Workout } from '@/features/workouts/workout';
import { formatMonth } from '@/shared/lib/dates';
import { ErrorMessage, Loading } from '@/shared/ui/Message';
import { Page } from '@/shared/ui/Page';
import { WorkoutList } from './WorkoutList';

function groupByMonth(workouts: Workout[]): [month: string, workouts: Workout[]][] {
  return [...Map.groupBy(workouts, (workout) => formatMonth(workout.startedAt))];
}

export function HistoryPage() {
  const { data: workouts, isPending, isError } = useWorkouts();
  return (
    <Page title="History">
      <div className="grid gap-4">
        {isPending && <Loading label="Loading your workouts" />}
        {isError && (
          <ErrorMessage>Your workouts couldn’t be loaded. Check your connection.</ErrorMessage>
        )}
        {workouts?.length === 0 && <p>Finished workouts are listed here, newest first.</p>}
        {groupByMonth(workouts ?? []).map(([month, monthWorkouts]) => (
          <section key={month}>
            <h2 className="flex max-w-160 items-end justify-between gap-2">
              {month}
              <span className="font-print text-sm text-print">
                {monthWorkouts.length} {monthWorkouts.length === 1 ? 'workout' : 'workouts'}
              </span>
            </h2>
            <WorkoutList workouts={monthWorkouts} />
          </section>
        ))}
      </div>
    </Page>
  );
}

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
      <div className="grid max-w-3xl gap-8">
        {isPending && <Loading label="Loading your workouts" />}
        {isError && (
          <ErrorMessage>Your workouts couldn’t be loaded. Check your connection.</ErrorMessage>
        )}
        {workouts?.length === 0 && <p>Finished workouts are listed here, newest first.</p>}
        {groupByMonth(workouts ?? []).map(([month, monthWorkouts]) => (
          <section key={month}>
            <h2 className="mb-2 flex items-baseline justify-between text-2xl">
              {month}
              <span className="font-sans text-sm font-normal text-ink-soft">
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

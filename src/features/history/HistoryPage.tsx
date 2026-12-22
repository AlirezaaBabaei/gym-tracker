import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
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
      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 4, maxWidth: 880 }}>
        {isPending && <Loading label="Loading your workouts" />}
        {isError && (
          <ErrorMessage>Your workouts couldn’t be loaded. Check your connection.</ErrorMessage>
        )}
        {workouts?.length === 0 && (
          <Typography>Finished workouts are listed here, newest first.</Typography>
        )}
        {groupByMonth(workouts ?? []).map(([month, monthWorkouts]) => (
          <section key={month}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'space-between',
                mb: 1,
              }}
            >
              <Typography variant="h2">{month}</Typography>
              <Typography variant="body2" color="textSecondary">
                {monthWorkouts.length} {monthWorkouts.length === 1 ? 'workout' : 'workouts'}
              </Typography>
            </Box>
            <WorkoutList workouts={monthWorkouts} />
          </section>
        ))}
      </Box>
    </Page>
  );
}

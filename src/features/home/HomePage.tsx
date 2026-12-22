import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { WorkoutList } from '@/features/history/WorkoutList';
import { useWorkouts } from '@/features/workouts/useWorkouts';
import { isSupabaseConfigured } from '@/shared/db/client';
import { ErrorMessage, Loading } from '@/shared/ui/Message';
import { StartPanel } from './StartPanel';
import { WeekStrip } from './WeekStrip';

const RECENT_COUNT = 5;

export function HomePage() {
  const { data: workouts, isPending, isError } = useWorkouts();
  return (
    <Box sx={{ maxWidth: { md: 960 }, px: { md: 5 }, pt: { md: 4 }, pb: 6 }}>
      <title>Train · Gym Tracker</title>
      <StartPanel />
      <Box
        sx={{
          px: { xs: 2, md: 0 },
          mt: 3,
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr)',
          gap: 4,
        }}
      >
        <Box component="section" aria-label="This week" sx={{ maxWidth: 560 }}>
          <WeekStrip workouts={workouts ?? []} />
        </Box>
        <section>
          <Typography variant="h2" sx={{ mb: 1 }}>
            Last workouts
          </Typography>
          {isPending && <Loading label="Loading your workouts" />}
          {isError && (
            <ErrorMessage>Your workouts couldn’t be loaded. Check your connection.</ErrorMessage>
          )}
          {workouts?.length === 0 && (
            <Typography>Nothing logged yet. Your first workout will show here.</Typography>
          )}
          {workouts && workouts.length > 0 && (
            <WorkoutList workouts={workouts.slice(0, RECENT_COUNT)} />
          )}
        </section>
        {!isSupabaseConfigured && (
          <Typography variant="body2" color="textSecondary">
            Workouts are saved in this browser only. Clearing its data deletes them.
          </Typography>
        )}
      </Box>
    </Box>
  );
}

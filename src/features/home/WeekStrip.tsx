import Check from '@mui/icons-material/Check';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { Workout } from '@/features/workouts/workout';
import { isSameDay, weekOf } from '@/shared/lib/dates';

const weekday = new Intl.DateTimeFormat('en-GB', { weekday: 'short' });
const fullDay = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric' });

/** This week at a glance, with a tick on the days that had a workout. */
export function WeekStrip({ workouts }: { workouts: Workout[] }) {
  const today = new Date();
  return (
    <Box
      component="ol"
      sx={{
        listStyle: 'none',
        m: 0,
        p: 0,
        display: 'grid',
        gridTemplateColumns: 'repeat(7, 1fr)',
        justifyItems: 'center',
      }}
    >
      {weekOf(today).map((day) => {
        const trained = workouts.some((workout) => isSameDay(new Date(workout.startedAt), day));
        const isToday = isSameDay(day, today);
        return (
          <Box
            component="li"
            key={day.toISOString()}
            aria-label={`${fullDay.format(day)}${isToday ? ', today' : ''}: ${trained ? 'trained' : 'no workout'}`}
            aria-current={isToday ? 'date' : undefined}
            sx={{ display: 'grid', justifyItems: 'center', gap: 0.5 }}
          >
            <Typography
              variant="body2"
              color={isToday ? 'textPrimary' : 'textSecondary'}
              sx={{ fontWeight: isToday ? 700 : 400 }}
            >
              {weekday.format(day)}
            </Typography>
            <Box
              sx={[
                {
                  width: 42,
                  height: 42,
                  display: 'grid',
                  placeItems: 'center',
                  borderRadius: '50%',
                  fontWeight: 600,
                },
                isToday && { border: '2px solid', borderColor: 'primary.main' },
                trained && { bgcolor: 'primary.main', color: 'primary.contrastText' },
              ]}
            >
              {trained ? <Check /> : day.getDate()}
            </Box>
          </Box>
        );
      })}
    </Box>
  );
}

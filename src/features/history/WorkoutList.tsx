import Box from '@mui/material/Box';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import Typography from '@mui/material/Typography';
import { Link } from 'react-router';
import { EquipmentPicture } from '@/features/exercises/components/EquipmentPicture';
import { useEquipmentLookup } from '@/features/exercises/useExercises';
import { RepeatWorkout } from '@/features/workouts/components/RepeatWorkout';
import { countSets, type Workout } from '@/features/workouts/workout';
import { formatDay } from '@/shared/lib/dates';

/** Each workout is pictured by the equipment it used. */
export function WorkoutList({ workouts }: { workouts: Workout[] }) {
  const equipmentOf = useEquipmentLookup();
  return (
    <List disablePadding>
      {workouts.map((workout) => {
        const sets = countSets(workout);
        return (
          <ListItem key={workout.id} disablePadding sx={{ gap: 1 }}>
            <ListItemButton
              component={Link}
              to={`/history/${workout.id}`}
              sx={{ gap: 2, minWidth: 0, px: 1, ml: -1, borderRadius: 1 }}
            >
              <EquipmentPicture
                equipment={[
                  ...new Set(workout.exercises.map((exercise) => equipmentOf(exercise.exerciseId))),
                ]}
                size={64}
              />
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography variant="h3" component="p">
                  {workout.name}
                </Typography>
                <Typography variant="body2">
                  {formatDay(workout.startedAt)}, {sets} {sets === 1 ? 'set' : 'sets'}
                </Typography>
                <Typography variant="body2" color="textSecondary" noWrap>
                  {workout.exercises.map((exercise) => exercise.exerciseName).join(', ')}
                </Typography>
              </Box>
            </ListItemButton>
            <RepeatWorkout workout={workout} />
          </ListItem>
        );
      })}
    </List>
  );
}

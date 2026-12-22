import EmojiEvents from '@mui/icons-material/EmojiEvents';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router';
import { EquipmentPicture } from '@/features/exercises/components/EquipmentPicture';
import { useEquipmentLookup } from '@/features/exercises/useExercises';
import { newRecordSetIds } from '@/features/progress/records';
import { useWeightUnit } from '@/features/settings/weightUnit';
import { useDeleteWorkout, useWorkouts } from '@/features/workouts/useWorkouts';
import { countSets, formatSet, totalVolumeKg, type Workout } from '@/features/workouts/workout';
import { formatDay, formatDuration, formatTime } from '@/shared/lib/dates';
import { fromKg } from '@/shared/lib/units';
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog';
import { ErrorMessage, Loading } from '@/shared/ui/Message';
import { Page } from '@/shared/ui/Page';

const back = { to: '/history', label: 'All workouts' };

export function WorkoutPage() {
  const { workoutId } = useParams();
  const { data: workouts = [], isPending, isError } = useWorkouts();
  const workout = workouts.find((candidate) => candidate.id === workoutId);

  if (isPending) return <Loading />;
  if (!workout) {
    return (
      <Page title="Workout not found" back={back}>
        <Typography>
          {isError
            ? 'Your workouts couldn’t be loaded. Check your connection.'
            : 'It may have been deleted.'}
        </Typography>
      </Page>
    );
  }
  return <WorkoutDetails workout={workout} workouts={workouts} />;
}

function WorkoutDetails({ workout, workouts }: { workout: Workout; workouts: Workout[] }) {
  const unit = useWeightUnit();
  const equipmentOf = useEquipmentLookup();
  const recordIds = newRecordSetIds(workout, workouts);
  const setCount = countSets(workout);
  const volume = fromKg(totalVolumeKg(workout.exercises.flatMap((e) => e.sets)), unit);

  return (
    <Page title={workout.name} back={back}>
      <Box sx={{ maxWidth: 880 }}>
        <Typography sx={{ mt: -1.5, mb: 3 }}>
          {formatDay(workout.startedAt)} at {formatTime(workout.startedAt)},{' '}
          {formatDuration(workout.startedAt, workout.finishedAt)}. {setCount}{' '}
          {setCount === 1 ? 'set' : 'sets'}
          {volume > 0 && `, ${Math.round(volume).toLocaleString('en')} ${unit} lifted in total`}.
        </Typography>
        <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 3 }}>
          {workout.exercises.map((exercise) => (
            <Box component="li" key={exercise.id} sx={{ display: 'flex', gap: 2 }}>
              <EquipmentPicture equipment={equipmentOf(exercise.exerciseId)} size={64} />
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="h2">
                  <Link
                    component={RouterLink}
                    to={`/exercises/${exercise.exerciseId}`}
                    color="inherit"
                    underline="hover"
                  >
                    {exercise.exerciseName}
                  </Link>
                </Typography>
                <Box
                  component="ol"
                  sx={{
                    listStyle: 'none',
                    p: 0,
                    m: 0,
                    mt: 1,
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 1,
                  }}
                >
                  {exercise.sets.map((set) => (
                    <li key={set.id}>
                      {recordIds.has(set.id) ? (
                        <Chip
                          color="secondary"
                          icon={<EmojiEvents />}
                          label={`${formatSet(set, unit)}, record`}
                          sx={{ fontSize: '1rem', fontWeight: 700 }}
                        />
                      ) : (
                        <Chip
                          variant="outlined"
                          label={formatSet(set, unit)}
                          sx={{ fontSize: '1rem' }}
                        />
                      )}
                    </li>
                  ))}
                </Box>
              </Box>
            </Box>
          ))}
        </Box>
        <DeleteWorkout workout={workout} />
      </Box>
    </Page>
  );
}

function DeleteWorkout({ workout }: { workout: Workout }) {
  const [asking, setAsking] = useState(false);
  const deleteWorkout = useDeleteWorkout();
  const navigate = useNavigate();
  return (
    <Box sx={{ mt: 5 }}>
      <Button variant="outlined" color="error" onClick={() => setAsking(true)}>
        Delete workout
      </Button>
      <ConfirmDialog
        open={asking}
        title="Delete this workout?"
        confirmLabel="Delete workout"
        cancelLabel="Keep it"
        busy={deleteWorkout.isPending}
        onConfirm={() =>
          deleteWorkout.mutate(workout.id, { onSuccess: () => void navigate('/history') })
        }
        onCancel={() => setAsking(false)}
      >
        <span>Its sets also leave your records and charts. This can’t be undone.</span>
        {deleteWorkout.isError && (
          <ErrorMessage>It wasn’t deleted. Check your connection and try again.</ErrorMessage>
        )}
      </ConfirmDialog>
    </Box>
  );
}

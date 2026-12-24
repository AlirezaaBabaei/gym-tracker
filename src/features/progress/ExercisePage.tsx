import Edit from '@mui/icons-material/Edit';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState, type ReactNode } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router';
import { EquipmentPicture } from '@/features/exercises/components/EquipmentPicture';
import { equipmentLabel, muscleLabel, type Exercise } from '@/features/exercises/exercise';
import { useDeleteExercise, useExercises } from '@/features/exercises/useExercises';
import { useWeightUnit } from '@/features/settings/weightUnit';
import { useWorkouts } from '@/features/workouts/useWorkouts';
import { formatSet } from '@/features/workouts/workout';
import { formatDay } from '@/shared/lib/dates';
import { formatWeight, type WeightUnit } from '@/shared/lib/units';
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog';
import { ErrorMessage, Loading } from '@/shared/ui/Message';
import { Page } from '@/shared/ui/Page';
import { ExerciseProgress } from './components/ExerciseProgress';
import {
  estimateOneRepMaxKg,
  recordsOf,
  sessionsOf,
  type ExerciseSession,
  type SetRecord,
} from './records';
import { useRenameExercise } from './useRenameExercise';

const back = { to: '/exercises', label: 'All exercises' };

export function ExercisePage() {
  const { exerciseId = '' } = useParams();
  const unit = useWeightUnit();
  const { exercises, isPending: exercisesPending } = useExercises();
  const workouts = useWorkouts();

  if (exercisesPending || workouts.isPending) return <Loading />;

  const exercise = exercises.find((candidate) => candidate.id === exerciseId);
  const sessions = sessionsOf(workouts.data ?? [], exerciseId);
  // A deleted custom exercise still has its history.
  const nameInHistory = workouts.data
    ?.flatMap((workout) => workout.exercises)
    .find((logged) => logged.exerciseId === exerciseId)?.exerciseName;
  const name = exercise?.name ?? nameInHistory;

  if (!name) {
    return (
      <Page title="Exercise not found" back={back}>
        <Typography>It may have been deleted.</Typography>
      </Page>
    );
  }

  return (
    <Page title={name} back={back}>
      {exercise && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5, mb: 4 }}>
          <EquipmentPicture equipment={exercise.equipment} size={132} />
          <div>
            <Typography variant="h3" component="p">
              {equipmentLabel(exercise.equipment)}
            </Typography>
            <Typography color="textSecondary">{muscleLabel(exercise.muscle)}</Typography>
            {exercise.custom && <RenameExercise exercise={exercise} />}
          </div>
        </Box>
      )}
      {workouts.isError && (
        <ErrorMessage>Your history couldn’t be loaded. Check your connection.</ErrorMessage>
      )}
      {workouts.isSuccess && sessions.length === 0 && (
        <Typography>
          You haven’t logged this one yet. Records and a chart appear here once you do.
        </Typography>
      )}
      {sessions.length > 0 && (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: 'minmax(0, 1fr)',
              lg: 'minmax(0, 3fr) minmax(0, 2fr)',
            },
            gap: 5,
          }}
        >
          <Box sx={{ display: 'grid', alignContent: 'start', gap: 5, minWidth: 0 }}>
            <Records sessions={sessions} unit={unit} />
            <Box component="section" sx={{ minWidth: 0 }}>
              <Typography variant="h2" sx={{ mb: 2 }}>
                Progress
              </Typography>
              <ExerciseProgress sessions={sessions} unit={unit} />
            </Box>
          </Box>
          <SessionList sessions={sessions} unit={unit} />
        </Box>
      )}
      {exercise?.custom && <DeleteExercise exercise={exercise} />}
    </Page>
  );
}

type SessionsProps = { sessions: ExerciseSession[]; unit: WeightUnit };

function Records({ sessions, unit }: SessionsProps) {
  const { heaviest, strongest, mostReps } = recordsOf(sessions);
  const oneRepMaxKg = strongest && estimateOneRepMaxKg(strongest.set);
  return (
    <section>
      <Typography variant="h2" sx={{ mb: 1 }}>
        Records
      </Typography>
      <Box component="dl" sx={{ m: 0 }}>
        {heaviest && (
          <RecordRow
            label="Heaviest"
            record={heaviest}
            value={`${formatWeight(heaviest.set.weightKg, unit)} ${unit}`}
            detail={`for ${heaviest.set.reps}`}
          />
        )}
        {strongest && oneRepMaxKg !== null && (
          <RecordRow
            label="Est. 1RM"
            record={strongest}
            value={`${formatWeight(Math.round(oneRepMaxKg * 10) / 10, unit)} ${unit}`}
            detail={`from ${formatSet(strongest.set, unit)}`}
          />
        )}
        {mostReps && (
          <RecordRow
            label="Most reps"
            record={mostReps}
            value={String(mostReps.set.reps)}
            detail={
              mostReps.set.weightKg > 0
                ? `at ${formatWeight(mostReps.set.weightKg, unit)} ${unit}`
                : null
            }
          />
        )}
      </Box>
    </section>
  );
}

type RecordRowProps = { label: string; record: SetRecord; value: string; detail: ReactNode };

function RecordRow({ label, record, value, detail }: RecordRowProps) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: '92px minmax(0, 1fr)',
        alignItems: 'baseline',
        py: 1.5,
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      <Typography component="dt" color="textSecondary">
        {label}
      </Typography>
      <Box component="dd" sx={{ m: 0 }}>
        <Typography variant="h4" component="span">
          {value}
        </Typography>{' '}
        <Typography component="span" color="textSecondary">
          {detail}
          {detail && ', '}
          {formatDay(record.date)}
        </Typography>
      </Box>
    </Box>
  );
}

function SessionList({ sessions, unit }: SessionsProps) {
  return (
    <section>
      <Typography variant="h2" sx={{ mb: 1 }}>
        Every session
      </Typography>
      <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
        {sessions.toReversed().map((session) => (
          <Box
            component="li"
            key={session.workoutId}
            sx={{
              display: 'grid',
              gridTemplateColumns: '108px minmax(0, 1fr)',
              py: 1.25,
              borderBottom: 1,
              borderColor: 'divider',
            }}
          >
            <Link component={RouterLink} to={`/history/${session.workoutId}`}>
              {formatDay(session.date)}
            </Link>
            <span>{session.sets.map((set) => formatSet(set, unit)).join(', ')}</span>
          </Box>
        ))}
      </Box>
    </section>
  );
}

function RenameExercise({ exercise }: { exercise: Exercise }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(exercise.name);
  const renameExercise = useRenameExercise();
  const trimmed = name.trim();

  const save = () => {
    if (!trimmed) return;
    renameExercise.mutate(
      { exerciseId: exercise.id, name: trimmed },
      { onSuccess: () => setOpen(false) },
    );
  };

  return (
    <>
      <Button
        variant="outlined"
        startIcon={<Edit />}
        onClick={() => {
          setName(exercise.name);
          setOpen(true);
        }}
        sx={{ mt: 1.5 }}
      >
        Change name
      </Button>
      <ConfirmDialog
        open={open}
        title="Change the name"
        confirmLabel="Save"
        confirmColor="primary"
        cancelLabel="Cancel"
        busy={renameExercise.isPending || !trimmed}
        onConfirm={save}
        onCancel={() => setOpen(false)}
      >
        <TextField
          label="Name"
          autoFocus
          autoComplete="off"
          value={name}
          onChange={(event) => setName(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') save();
          }}
          helperText="Your past workouts show the new name too."
          slotProps={{ htmlInput: { maxLength: 80 } }}
        />
        {renameExercise.isError && (
          <ErrorMessage>The name wasn’t saved. Check your connection and try again.</ErrorMessage>
        )}
      </ConfirmDialog>
    </>
  );
}

function DeleteExercise({ exercise }: { exercise: Exercise }) {
  const [asking, setAsking] = useState(false);
  const deleteExercise = useDeleteExercise();
  const navigate = useNavigate();
  return (
    <Box sx={{ mt: 5 }}>
      <Button variant="outlined" color="error" onClick={() => setAsking(true)}>
        Delete exercise
      </Button>
      <ConfirmDialog
        open={asking}
        title={`Delete ${exercise.name}?`}
        confirmLabel="Yes, delete"
        cancelLabel="No, keep it"
        busy={deleteExercise.isPending}
        onConfirm={() =>
          deleteExercise.mutate(exercise.id, { onSuccess: () => void navigate('/exercises') })
        }
        onCancel={() => setAsking(false)}
      >
        <span>It leaves your exercise list. Workouts you logged with it stay in your history.</span>
        {deleteExercise.isError && (
          <ErrorMessage>It wasn’t deleted. Check your connection and try again.</ErrorMessage>
        )}
      </ConfirmDialog>
    </Box>
  );
}

import ArrowBack from '@mui/icons-material/ArrowBack';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import InputBase from '@mui/material/InputBase';
import Typography from '@mui/material/Typography';
import { visuallyHidden } from '@mui/utils';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import type { Exercise } from '@/features/exercises/exercise';
import { recordsOf, sessionsOf } from '@/features/progress/records';
import { formatDuration, formatTime, toDay } from '@/shared/lib/dates';
import { useNow } from '@/shared/lib/useNow';
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog';
import { DayField } from '@/shared/ui/DayField';
import { ErrorMessage } from '@/shared/ui/Message';
import { Page } from '@/shared/ui/Page';
import { ExerciseLog } from './components/ExerciseLog';
import { ExercisePicker } from './components/ExercisePicker';
import { RemovedSetMessage, type RemovedSet } from './components/RemovedSetMessage';
import { addExercise, countDraftSets, restoreSet, toWorkout, type Draft } from './draft';
import { useDraft } from './draftContext';
import { useSaveWorkout, useWorkouts } from './useWorkouts';
import { lastSetsOf } from './workout';

export function ActiveWorkoutPage() {
  const { draft, start } = useDraft();
  if (draft) return <ActiveWorkout draft={draft} />;
  return (
    <Page title="Workout">
      <Typography sx={{ mb: 2 }}>No workout in progress.</Typography>
      <Button variant="contained" onClick={start}>
        Start workout
      </Button>
    </Page>
  );
}

type OpenDialog = 'picker' | 'discard' | 'unticked' | null;

function ActiveWorkout({ draft }: { draft: Draft }) {
  const { update, discard } = useDraft();
  const { data: workouts = [], isError: historyFailed } = useWorkouts();
  const saveWorkout = useSaveWorkout();
  const navigate = useNavigate();
  const now = useNow();
  const [dialog, setDialog] = useState<OpenDialog>(null);
  const [removedSet, setRemovedSet] = useState<RemovedSet | null>(null);
  const setCounts = countDraftSets(draft);

  const save = () => {
    setDialog(null);
    saveWorkout.mutate(toWorkout(draft), {
      onSuccess: () => {
        // Leave this page before its draft goes away.
        void navigate(`/history/${draft.id}`, { flushSync: true });
        discard();
      },
    });
  };

  const pick = (exercise: Exercise) => {
    const lastSets = lastSetsOf(workouts, exercise.id);
    update((current) => addExercise(current, exercise, lastSets.length));
    setDialog(null);
  };

  return (
    <Box sx={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <title>{`${draft.name || 'Workout'} · Gym Tracker`}</title>
      <Box sx={{ flex: 1, px: { xs: 2, md: 5 }, pt: { xs: 1, md: 4 }, pb: 4 }}>
        <Box component="header" sx={{ mb: 3 }}>
          <Button
            component={Link}
            to="/"
            startIcon={<ArrowBack />}
            sx={{ ml: -2, display: { md: 'none' } }}
          >
            Train
          </Button>
          <Typography variant="h1" sx={visuallyHidden}>
            Workout in progress
          </Typography>
          <InputBase
            fullWidth
            value={draft.name}
            onChange={(event) => update((current) => ({ ...current, name: event.target.value }))}
            slotProps={{ input: { 'aria-label': 'Workout name', maxLength: 80 } }}
            sx={(theme) => ({
              ...theme.typography.h1,
              '& input': { p: 0, height: 'auto' },
              '&:hover, &.Mui-focused': { boxShadow: '0 2px 0 currentColor' },
            })}
          />
          <Typography color="textSecondary" sx={{ mt: 0.5 }}>
            Started {formatTime(draft.startedAt)},{' '}
            {formatDuration(draft.startedAt, now.toISOString())} so far
          </Typography>
          <Box sx={{ mt: 2 }}>
            <DayField
              value={draft.day ?? toDay(new Date(draft.startedAt))}
              onChange={(day) => update((current) => ({ ...current, day }))}
            />
          </Box>
        </Box>

        {historyFailed && (
          <Box sx={{ mb: 3 }}>
            <ErrorMessage>
              Last time’s numbers couldn’t be loaded. You can still log this workout.
            </ErrorMessage>
          </Box>
        )}
        {draft.exercises.length === 0 && (
          <Typography sx={{ maxWidth: 480 }}>
            Add your first exercise. If you’ve done it before, last time’s numbers show next to each
            set.
          </Typography>
        )}

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'repeat(2, minmax(0, 1fr))' },
            alignItems: 'start',
            columnGap: 7,
            rowGap: 5,
          }}
        >
          {draft.exercises.map((exercise, index) => (
            <ExerciseLog
              key={exercise.id}
              exercise={exercise}
              unit={draft.unit}
              lastSets={lastSetsOf(workouts, exercise.exerciseId)}
              previousBestKg={
                recordsOf(sessionsOf(workouts, exercise.exerciseId)).heaviest?.set.weightKg ?? null
              }
              isFirst={index === 0}
              isLast={index === draft.exercises.length - 1}
              onSetRemoved={(exerciseId, set, setIndex) =>
                setRemovedSet({ exerciseId, set, index: setIndex })
              }
              update={update}
            />
          ))}
        </Box>

        <Box sx={{ mt: 4, display: 'grid', gap: 2, justifyItems: 'start' }}>
          {saveWorkout.isError && (
            <ErrorMessage>
              The workout wasn’t saved. It’s still on this device, so try again when you’re back
              online.
            </ErrorMessage>
          )}
          <Button color="error" onClick={() => setDialog('discard')} sx={{ ml: -2 }}>
            Delete workout
          </Button>
        </Box>
      </Box>

      <Box
        sx={{
          position: 'sticky',
          bottom: 0,
          zIndex: 1,
          display: 'flex',
          gap: 1.5,
          px: { xs: 2, md: 5 },
          pt: 1.5,
          pb: 'calc(12px + env(safe-area-inset-bottom))',
          bgcolor: 'background.default',
          borderTop: 1,
          borderColor: 'divider',
          '& > button': { flex: { xs: 1, sm: 'none' }, minHeight: 52 },
        }}
      >
        <Button
          variant={draft.exercises.length === 0 ? 'contained' : 'outlined'}
          onClick={() => setDialog('picker')}
        >
          Add exercise
        </Button>
        {setCounts.done > 0 && (
          <Button
            variant="contained"
            disabled={saveWorkout.isPending}
            onClick={() => (setCounts.typedButNotDone > 0 ? setDialog('unticked') : save())}
          >
            {saveWorkout.isPending ? 'Saving…' : 'Finish workout'}
          </Button>
        )}
      </Box>

      <RemovedSetMessage
        removed={removedSet}
        unit={draft.unit}
        onUndo={({ exerciseId, set, index }) => {
          update((current) => restoreSet(current, exerciseId, set, index));
          setRemovedSet(null);
        }}
        onClose={() => setRemovedSet(null)}
      />
      <ExercisePicker
        open={dialog === 'picker'}
        workouts={workouts}
        onPick={pick}
        onClose={() => setDialog(null)}
      />
      <ConfirmDialog
        open={dialog === 'unticked'}
        title="Finish without the unticked sets?"
        confirmLabel="Finish workout"
        confirmColor="primary"
        cancelLabel="Go back"
        onConfirm={save}
        onCancel={() => setDialog(null)}
      >
        {setCounts.typedButNotDone === 1
          ? 'One set has numbers but isn’t ticked as done. It won’t be saved.'
          : `${setCounts.typedButNotDone} sets have numbers but aren’t ticked as done. They won’t be saved.`}
      </ConfirmDialog>
      <ConfirmDialog
        open={dialog === 'discard'}
        title="Delete this workout?"
        confirmLabel="Yes, delete"
        cancelLabel="No, keep it"
        onConfirm={() => {
          void navigate('/', { flushSync: true });
          discard();
        }}
        onCancel={() => setDialog(null)}
      >
        Everything you logged since {formatTime(draft.startedAt)} will be gone.
      </ConfirmDialog>
    </Box>
  );
}

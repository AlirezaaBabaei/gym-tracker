import { useState } from 'react';
import { useNavigate } from 'react-router';
import type { Exercise } from '@/features/exercises/exercise';
import { formatDuration, formatTime } from '@/shared/lib/dates';
import { useNow } from '@/shared/lib/useNow';
import { Button } from '@/shared/ui/Button';
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog';
import { ErrorMessage } from '@/shared/ui/Message';
import { Page } from '@/shared/ui/Page';
import { ExerciseLog } from './components/ExerciseLog';
import { ExercisePicker } from './components/ExercisePicker';
import { addExercise, countDraftSets, toWorkout, type Draft } from './draft';
import { useDraft } from './draftContext';
import { useSaveWorkout, useWorkouts } from './useWorkouts';
import { lastSetsOf } from './workout';

export function ActiveWorkoutPage() {
  const { draft, start } = useDraft();
  if (draft) return <ActiveWorkout draft={draft} />;
  return (
    <Page title="Workout">
      <p className="mb-4">No workout in progress.</p>
      <Button variant="primary" onClick={start}>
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
    <div className="px-4 pt-4 pb-10 md:px-10 md:pt-8">
      <title>{`${draft.name || 'Workout'} · Gym Tracker`}</title>
      <header className="mb-6 grid gap-1">
        <h1 className="sr-only">Workout in progress</h1>
        <input
          aria-label="Workout name"
          className="-ml-1 w-full rounded-sm border border-transparent px-1 text-4xl font-bold condensed hover:border-field md:text-5xl"
          maxLength={80}
          value={draft.name}
          onChange={(event) => update((current) => ({ ...current, name: event.target.value }))}
        />
        <p className="text-ink-soft">
          Started {formatTime(draft.startedAt)},{' '}
          {formatDuration(draft.startedAt, now.toISOString())} so far
        </p>
      </header>

      {historyFailed && (
        <div className="mb-6">
          <ErrorMessage>
            Last time’s numbers couldn’t be loaded. You can still log this workout.
          </ErrorMessage>
        </div>
      )}

      {draft.exercises.length === 0 && (
        <p className="mb-4 max-w-md">
          Add your first exercise. If you’ve done it before, last time’s numbers show next to each
          set.
        </p>
      )}

      <div className="grid items-start gap-x-10 gap-y-8 xl:grid-cols-2">
        {draft.exercises.map((exercise, index) => (
          <ExerciseLog
            key={exercise.id}
            exercise={exercise}
            unit={draft.unit}
            lastSets={lastSetsOf(workouts, exercise.exerciseId)}
            isFirst={index === 0}
            update={update}
          />
        ))}
      </div>

      <div className="mt-8 grid gap-3">
        {saveWorkout.isError && (
          <ErrorMessage>
            The workout wasn’t saved. It’s still on this device, so try again when you’re back
            online.
          </ErrorMessage>
        )}
        <div className="flex flex-wrap gap-2">
          <Button
            variant={draft.exercises.length === 0 ? 'primary' : 'secondary'}
            onClick={() => setDialog('picker')}
          >
            Add exercise
          </Button>
          {setCounts.done > 0 && (
            <Button
              variant="primary"
              disabled={saveWorkout.isPending}
              onClick={() => (setCounts.typedButNotDone > 0 ? setDialog('unticked') : save())}
            >
              {saveWorkout.isPending ? 'Saving…' : 'Finish workout'}
            </Button>
          )}
          <Button variant="quiet" onClick={() => setDialog('discard')}>
            Discard workout
          </Button>
        </div>
      </div>

      {dialog === 'picker' && (
        <ExercisePicker workouts={workouts} onPick={pick} onClose={() => setDialog(null)} />
      )}
      {dialog === 'unticked' && (
        <ConfirmDialog
          title="Finish without the unticked sets?"
          confirmLabel="Finish workout"
          confirmVariant="primary"
          cancelLabel="Go back"
          onConfirm={save}
          onCancel={() => setDialog(null)}
        >
          {setCounts.typedButNotDone === 1
            ? 'One set has numbers but isn’t ticked as done. It won’t be saved.'
            : `${setCounts.typedButNotDone} sets have numbers but aren’t ticked as done. They won’t be saved.`}
        </ConfirmDialog>
      )}
      {dialog === 'discard' && (
        <ConfirmDialog
          title="Discard this workout?"
          confirmLabel="Discard workout"
          cancelLabel="Keep logging"
          onConfirm={() => {
            void navigate('/', { flushSync: true });
            discard();
          }}
          onCancel={() => setDialog(null)}
        >
          Everything you logged since {formatTime(draft.startedAt)} will be gone.
        </ConfirmDialog>
      )}
    </div>
  );
}

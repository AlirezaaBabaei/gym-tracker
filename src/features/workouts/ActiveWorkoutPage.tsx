import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import type { Exercise } from '@/features/exercises/exercise';
import { recordsOf, sessionsOf } from '@/features/progress/records';
import { formatDay, formatDuration, formatTime } from '@/shared/lib/dates';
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
    <div className="flex min-h-dvh flex-col">
      <title>{`${draft.name || 'Workout'} · Gym Tracker`}</title>
      <div className="flex-1 pb-8 xl:relative">
        {/* On a wide screen the workout is a two-page spread, each with its margin line. */}
        {draft.exercises.length > 1 && (
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-1/2 ml-8 hidden w-[1.5px] bg-margin-line xl:block"
          />
        )}
        <header className="relative pr-2 pl-10">
          <div className="flex h-8 items-end justify-between gap-2">
            <Link to="/" className="underline underline-offset-4 hover:decoration-2 md:invisible">
              Close
            </Link>
            <p className="font-pen text-note text-pen">
              {formatDay(draft.startedAt)}, {formatTime(draft.startedAt)}
            </p>
          </div>
          <h1 className="sr-only">Workout in progress</h1>
          <input
            aria-label="Workout name"
            className="-ml-1 h-8 w-full border border-transparent bg-transparent px-1 font-pen text-title text-pen hover:border-pencil"
            maxLength={80}
            value={draft.name}
            onChange={(event) => update((current) => ({ ...current, name: event.target.value }))}
          />
          <p className="mb-4">{formatDuration(draft.startedAt, now.toISOString())} so far</p>
          {historyFailed && (
            <ErrorMessage>
              Last time’s numbers couldn’t be loaded. You can still log this workout.
            </ErrorMessage>
          )}
          {draft.exercises.length === 0 && (
            <p className="max-w-100">
              Add your first exercise. If you’ve done it before, last time’s numbers show next to
              each set.
            </p>
          )}
        </header>

        <div className="grid items-start gap-y-4 xl:grid-cols-2">
          {draft.exercises.map((exercise, index) => (
            <ExerciseLog
              key={exercise.id}
              exercise={exercise}
              unit={draft.unit}
              lastSets={lastSetsOf(workouts, exercise.exerciseId)}
              previousBestKg={
                recordsOf(sessionsOf(workouts, exercise.exerciseId)).heaviest?.set.weightKg ?? null
              }
              position={index + 1}
              update={update}
            />
          ))}
        </div>

        <div className="mt-4 pr-2 pl-10">
          {saveWorkout.isError && (
            <ErrorMessage>
              The workout wasn’t saved. It’s still on this device, so try again when you’re back
              online.
            </ErrorMessage>
          )}
          <Button variant="quiet" className="-ml-1" onClick={() => setDialog('discard')}>
            Discard workout
          </Button>
        </div>
      </div>

      <div className="sticky bottom-0 bg-cover pb-safe text-on-cover md:border-l md:border-on-cover/30">
        <div className="flex h-10 items-stretch justify-between font-semibold">
          <button
            type="button"
            className="px-3 underline-offset-4 outline-offset-[-4px] outline-current! hover:underline"
            onClick={() => setDialog('picker')}
          >
            Add exercise
          </button>
          {setCounts.done > 0 && (
            <button
              type="button"
              className="px-3 underline-offset-4 outline-offset-[-4px] outline-current! hover:underline"
              disabled={saveWorkout.isPending}
              onClick={() => (setCounts.typedButNotDone > 0 ? setDialog('unticked') : save())}
            >
              {saveWorkout.isPending ? 'Saving…' : 'Finish workout'}
            </button>
          )}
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

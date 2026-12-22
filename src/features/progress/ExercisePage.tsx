import { useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { equipmentLabel, muscleLabel, type Exercise } from '@/features/exercises/exercise';
import { useDeleteExercise, useExercises } from '@/features/exercises/useExercises';
import { useWeightUnit } from '@/features/settings/weightUnit';
import { useWorkouts } from '@/features/workouts/useWorkouts';
import { formatSet } from '@/features/workouts/workout';
import { formatDay } from '@/shared/lib/dates';
import { formatWeight, type WeightUnit } from '@/shared/lib/units';
import { Button } from '@/shared/ui/Button';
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
        <p>It may have been deleted.</p>
      </Page>
    );
  }

  return (
    <Page title={name} back={back}>
      {exercise && (
        <p className="mb-4">
          {muscleLabel(exercise.muscle)}, {equipmentLabel(exercise.equipment).toLowerCase()}
        </p>
      )}
      {workouts.isError && (
        <ErrorMessage>Your history couldn’t be loaded. Check your connection.</ErrorMessage>
      )}
      {workouts.isSuccess && sessions.length === 0 && (
        <p>You haven’t logged this one yet. Records and a chart appear here once you do.</p>
      )}
      {sessions.length > 0 && (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-x-8 gap-y-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div className="grid grid-cols-[minmax(0,1fr)] content-start gap-4">
            <Records sessions={sessions} unit={unit} />
            <section>
              <h2>Progress</h2>
              <ExerciseProgress sessions={sessions} unit={unit} />
            </section>
          </div>
          <SessionList sessions={sessions} unit={unit} />
        </div>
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
      <h2>Records</h2>
      <dl>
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
      </dl>
    </section>
  );
}

type RecordRowProps = { label: string; record: SetRecord; value: string; detail: ReactNode };

function RecordRow({ label, record, value, detail }: RecordRowProps) {
  return (
    <div className="grid grid-cols-[calc(var(--spacing)*13)_minmax(0,1fr)] gap-x-1">
      <dt className="self-end text-sm font-semibold">{label}</dt>
      <dd className="font-pen text-number text-pen">{value}</dd>
      <dd className="col-start-2 text-sm">
        {detail}
        {detail && ', '}
        {formatDay(record.date)}
      </dd>
    </div>
  );
}

function SessionList({ sessions, unit }: SessionsProps) {
  return (
    <section>
      <h2>Every session</h2>
      <ul>
        {sessions.toReversed().map((session) => (
          <li
            key={session.workoutId}
            className="grid grid-cols-[calc(var(--spacing)*15)_1fr] gap-x-2 pb-2"
          >
            <Link
              to={`/history/${session.workoutId}`}
              className="underline underline-offset-4 hover:decoration-2"
            >
              {formatDay(session.date)}
            </Link>
            <span className="font-pen text-note text-pen">
              {session.sets.map((set) => formatSet(set, unit)).join(', ')}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function DeleteExercise({ exercise }: { exercise: Exercise }) {
  const [asking, setAsking] = useState(false);
  const deleteExercise = useDeleteExercise();
  const navigate = useNavigate();
  return (
    <div className="mt-8">
      <Button variant="danger" onClick={() => setAsking(true)}>
        Delete exercise
      </Button>
      {asking && (
        <ConfirmDialog
          title={`Delete ${exercise.name}?`}
          confirmLabel="Delete exercise"
          cancelLabel="Keep it"
          busy={deleteExercise.isPending}
          onConfirm={() =>
            deleteExercise.mutate(exercise.id, { onSuccess: () => void navigate('/exercises') })
          }
          onCancel={() => setAsking(false)}
        >
          <p>It leaves your exercise list. Workouts you logged with it stay in your history.</p>
          {deleteExercise.isError && (
            <ErrorMessage>It wasn’t deleted. Check your connection and try again.</ErrorMessage>
          )}
        </ConfirmDialog>
      )}
    </div>
  );
}

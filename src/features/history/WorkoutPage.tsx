import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { newRecordSetIds } from '@/features/progress/records';
import { useWeightUnit } from '@/features/settings/weightUnit';
import { useDeleteWorkout, useWorkouts } from '@/features/workouts/useWorkouts';
import { countSets, formatSet, totalVolumeKg, type Workout } from '@/features/workouts/workout';
import { cn } from '@/shared/lib/cn';
import { formatDay, formatDuration, formatTime } from '@/shared/lib/dates';
import { fromKg } from '@/shared/lib/units';
import { Button } from '@/shared/ui/Button';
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
        <p>
          {isError
            ? 'Your workouts couldn’t be loaded. Check your connection.'
            : 'It may have been deleted.'}
        </p>
      </Page>
    );
  }
  return <WorkoutDetails workout={workout} workouts={workouts} />;
}

function WorkoutDetails({ workout, workouts }: { workout: Workout; workouts: Workout[] }) {
  const unit = useWeightUnit();
  const recordIds = newRecordSetIds(workout, workouts);
  const setCount = countSets(workout);
  const volume = fromKg(totalVolumeKg(workout.exercises.flatMap((e) => e.sets)), unit);

  return (
    <Page title={workout.name} back={back}>
      <div className="max-w-3xl">
        <p className="-mt-2 mb-6">
          {formatDay(workout.startedAt)} at {formatTime(workout.startedAt)},{' '}
          {formatDuration(workout.startedAt, workout.finishedAt)}. {setCount}{' '}
          {setCount === 1 ? 'set' : 'sets'}
          {volume > 0 && `, ${Math.round(volume).toLocaleString('en')} ${unit} lifted in total`}.
        </p>
        <ul className="border-t-2 border-ink">
          {workout.exercises.map((exercise) => (
            <li
              key={exercise.id}
              className="grid gap-x-6 gap-y-1 border-b border-rule py-3 sm:grid-cols-[1fr_1fr]"
            >
              <h2 className="text-xl leading-tight">
                <Link to={`/exercises/${exercise.exerciseId}`} className="hover:underline">
                  {exercise.exerciseName}
                </Link>
              </h2>
              <ol className="flex flex-wrap gap-x-4 gap-y-1 text-xl condensed tabular-nums">
                {exercise.sets.map((set) => {
                  const isRecord = recordIds.has(set.id);
                  return (
                    <li
                      key={set.id}
                      className={cn(isRecord && 'rounded-sm bg-mark px-1.5 text-on-mark')}
                    >
                      {formatSet(set, unit)}
                      {isRecord && <strong className="ml-1.5 text-sm">Record</strong>}
                    </li>
                  );
                })}
              </ol>
            </li>
          ))}
        </ul>
        <DeleteWorkout workout={workout} />
      </div>
    </Page>
  );
}

function DeleteWorkout({ workout }: { workout: Workout }) {
  const [asking, setAsking] = useState(false);
  const deleteWorkout = useDeleteWorkout();
  const navigate = useNavigate();
  return (
    <div className="mt-10">
      <Button variant="danger" onClick={() => setAsking(true)}>
        Delete workout
      </Button>
      {asking && (
        <ConfirmDialog
          title="Delete this workout?"
          confirmLabel="Delete workout"
          cancelLabel="Keep it"
          busy={deleteWorkout.isPending}
          onConfirm={() =>
            deleteWorkout.mutate(workout.id, { onSuccess: () => void navigate('/history') })
          }
          onCancel={() => setAsking(false)}
        >
          <p>Its sets also leave your records and charts. This can’t be undone.</p>
          {deleteWorkout.isError && (
            <ErrorMessage>It wasn’t deleted. Check your connection and try again.</ErrorMessage>
          )}
        </ConfirmDialog>
      )}
    </div>
  );
}

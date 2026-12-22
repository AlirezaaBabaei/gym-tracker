import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { newRecordSetIds } from '@/features/progress/records';
import { useWeightUnit } from '@/features/settings/weightUnit';
import { useDeleteWorkout, useWorkouts } from '@/features/workouts/useWorkouts';
import { countSets, formatSet, totalVolumeKg, type Workout } from '@/features/workouts/workout';
import { formatDay, formatDuration, formatTime } from '@/shared/lib/dates';
import { fromKg } from '@/shared/lib/units';
import { Button } from '@/shared/ui/Button';
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog';
import { ErrorMessage, Loading } from '@/shared/ui/Message';
import { marginRowStyles } from '@/shared/ui/marginStyles';
import { Page } from '@/shared/ui/Page';
import { RecordRing } from '@/shared/ui/PenMarks';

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
      <div className="max-w-160">
        <p className="mb-4">
          {formatDay(workout.startedAt)} at {formatTime(workout.startedAt)},{' '}
          {formatDuration(workout.startedAt, workout.finishedAt)}. {setCount}{' '}
          {setCount === 1 ? 'set' : 'sets'}
          {volume > 0 && `, ${Math.round(volume).toLocaleString('en')} ${unit} lifted in total`}.
        </p>
        <ol>
          {workout.exercises.map((exercise, index) => (
            <li key={exercise.id} className={`${marginRowStyles} mb-4`}>
              <span aria-hidden="true" className="text-center font-pen text-line text-pen">
                {index + 1}
              </span>
              <h2 className="min-w-0">
                <Link
                  to={`/exercises/${exercise.exerciseId}`}
                  className="underline decoration-[1.5px] underline-offset-4 hover:decoration-2"
                >
                  {exercise.exerciseName}
                </Link>
              </h2>
              <ul className="col-start-2 flex flex-wrap gap-x-4 font-pen text-line text-pen">
                {exercise.sets.map((set) => {
                  const isRecord = recordIds.has(set.id);
                  return (
                    <li key={set.id} className="whitespace-nowrap">
                      <span className="relative">
                        {formatSet(set, unit)}
                        {isRecord && (
                          <RecordRing className="-top-1 -left-3 h-[calc(100%+13px)] w-[calc(100%+39px)]" />
                        )}
                      </span>
                      {isRecord && <span className="ml-4 text-note text-red-pen">record!</span>}
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ol>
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
    <div className="mt-8">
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

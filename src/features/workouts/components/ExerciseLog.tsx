import { Link } from 'react-router';
import { isWeightOptional } from '@/features/exercises/exercise';
import { fromKg, toKg, type WeightUnit } from '@/shared/lib/units';
import { Button } from '@/shared/ui/Button';
import {
  addSet,
  completeSet,
  editSet,
  moveExerciseUp,
  removeExercise,
  removeSet,
  reopenSet,
  type Draft,
  type DraftExercise,
  type SetValues,
} from '../draft';
import { parseWeight } from '../setInput';
import { formatSet, type WorkoutSet } from '../workout';
import { PlateDiagram } from './PlateDiagram';
import { SetRow, setGridStyles } from './SetRow';

type ExerciseLogProps = {
  exercise: DraftExercise;
  unit: WeightUnit;
  lastSets: WorkoutSet[];
  /** The heaviest this exercise has been lifted before, or null if never. */
  previousBestKg: number | null;
  position: number;
  update: (change: (draft: Draft) => Draft) => void;
};

/** The heaviest ticked set, if it beats everything before this workout. */
function findRecord(exercise: DraftExercise, previousBestKg: number | null, unit: WeightUnit) {
  if (previousBestKg === null) return null;
  let record: { setId: string; gain: number } | null = null;
  for (const set of exercise.sets) {
    const weightKg = set.done ? toKg(parseWeight(set.weight) ?? 0, unit) : 0;
    const gain = fromKg(weightKg - previousBestKg, unit);
    if (gain > (record?.gain ?? 0)) record = { setId: set.id, gain };
  }
  return record;
}

/** Last time's numbers for this set or, failing that, the set just before it. */
function suggestValues(
  exercise: DraftExercise,
  index: number,
  lastSets: WorkoutSet[],
  unit: WeightUnit,
): SetValues {
  const last = lastSets[index];
  if (last) return { weight: String(fromKg(last.weightKg, unit)), reps: String(last.reps) };
  const previous = exercise.sets[index - 1];
  return { weight: previous?.weight ?? '', reps: previous?.reps ?? '' };
}

export function ExerciseLog({
  exercise,
  unit,
  lastSets,
  previousBestKg,
  position,
  update,
}: ExerciseLogProps) {
  const suggestions = exercise.sets.map((_, index) =>
    suggestValues(exercise, index, lastSets, unit),
  );
  const nextIndex = exercise.sets.findIndex((set) => !set.done);
  const nextWeight = parseWeight(
    exercise.sets[nextIndex]?.weight || (suggestions[nextIndex]?.weight ?? ''),
  );
  const record = findRecord(exercise, previousBestKg, unit);
  const finalSet = exercise.sets.at(-1);

  return (
    <section aria-label={exercise.exerciseName}>
      <div className="pr-2 pl-10">
        <h2 className="break-words">
          {position}.{' '}
          <Link
            to={`/exercises/${exercise.exerciseId}`}
            className="underline decoration-[1.5px] underline-offset-4 hover:decoration-2"
          >
            {exercise.exerciseName}
          </Link>
        </h2>
        {exercise.equipment === 'barbell' && (
          <div className="flex h-8 items-center">
            {nextWeight !== null && <PlateDiagram weight={nextWeight} unit={unit} />}
          </div>
        )}
      </div>

      <div aria-hidden="true" className={`${setGridStyles} text-sm font-semibold`}>
        <span className="text-center">Set</span>
        <span className="pl-2">Last time</span>
        <span className="text-center">{unit}</span>
        <span className="text-center">Reps</span>
        <span className="text-center">Done</span>
      </div>
      <ol>
        {exercise.sets.map((set, index) => {
          const last = lastSets[index];
          return (
            <SetRow
              key={set.id}
              number={index + 1}
              set={set}
              last={last ? formatSet(last, unit) : null}
              suggestion={suggestions[index] ?? { weight: '', reps: '' }}
              unit={unit}
              isRecord={record?.setId === set.id}
              weightOptional={isWeightOptional(exercise.equipment)}
              onEdit={(values) => update((draft) => editSet(draft, exercise.id, set.id, values))}
              onComplete={(values) =>
                update((draft) => completeSet(draft, exercise.id, set.id, values))
              }
              onReopen={() => update((draft) => reopenSet(draft, exercise.id, set.id))}
            />
          );
        })}
      </ol>

      {record && (
        <p className="pl-10 font-pen text-note text-red-pen">
          new best! +{record.gain} {unit}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-x-2 pt-2 pr-2 pl-10 text-sm">
        <Button onClick={() => update((draft) => addSet(draft, exercise.id))}>Add set</Button>
        {finalSet && exercise.sets.length > 1 && (
          <Button
            variant="quiet"
            onClick={() => update((draft) => removeSet(draft, exercise.id, finalSet.id))}
          >
            Remove set
          </Button>
        )}
        {position > 1 && (
          <Button
            variant="quiet"
            onClick={() => update((draft) => moveExerciseUp(draft, exercise.id))}
          >
            Move up
          </Button>
        )}
        <Button
          variant="quiet"
          onClick={() => update((draft) => removeExercise(draft, exercise.id))}
        >
          Remove exercise
        </Button>
      </div>
    </section>
  );
}

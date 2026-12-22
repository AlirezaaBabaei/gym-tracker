import { Link } from 'react-router';
import { isWeightOptional } from '@/features/exercises/exercise';
import { fromKg, type WeightUnit } from '@/shared/lib/units';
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
  isFirst: boolean;
  update: (change: (draft: Draft) => Draft) => void;
};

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

export function ExerciseLog({ exercise, unit, lastSets, isFirst, update }: ExerciseLogProps) {
  const suggestions = exercise.sets.map((_, index) =>
    suggestValues(exercise, index, lastSets, unit),
  );
  const nextIndex = exercise.sets.findIndex((set) => !set.done);
  const nextWeight = parseWeight(
    exercise.sets[nextIndex]?.weight || (suggestions[nextIndex]?.weight ?? ''),
  );
  const finalSet = exercise.sets.at(-1);

  return (
    <section aria-label={exercise.exerciseName} className="border-t-2 border-ink pt-3">
      <h2 className="text-2xl leading-tight">
        <Link to={`/exercises/${exercise.exerciseId}`} className="hover:underline">
          {exercise.exerciseName}
        </Link>
      </h2>

      {exercise.equipment === 'barbell' && (
        <div className="flex h-12 items-center">
          {nextWeight !== null && <PlateDiagram weight={nextWeight} unit={unit} />}
        </div>
      )}

      <div aria-hidden="true" className={`${setGridStyles} py-1 pl-2 text-sm text-ink-soft`}>
        <span>Set</span>
        <span>Last time</span>
        <span className="text-center">{unit}</span>
        <span className="text-center">Reps</span>
        <span className="text-center">Done</span>
      </div>
      <ol className="grid gap-1">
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

      <div className="mt-2 flex flex-wrap items-center gap-x-1 text-sm">
        <Button onClick={() => update((draft) => addSet(draft, exercise.id))}>Add set</Button>
        {finalSet && exercise.sets.length > 1 && (
          <Button
            variant="quiet"
            onClick={() => update((draft) => removeSet(draft, exercise.id, finalSet.id))}
          >
            Remove set
          </Button>
        )}
        {!isFirst && (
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

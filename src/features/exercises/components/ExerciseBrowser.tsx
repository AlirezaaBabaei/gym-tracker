import { useState, type ReactNode } from 'react';
import { Button } from '@/shared/ui/Button';
import { SelectField, TextField } from '@/shared/ui/Field';
import { ErrorMessage, Loading } from '@/shared/ui/Message';
import { EQUIPMENT, equipmentLabel, muscleLabel, MUSCLES, type Exercise } from '../exercise';
import { NO_FILTER, searchExercises } from '../searchExercises';
import { useExercises } from '../useExercises';
import { NewExerciseForm } from './NewExerciseForm';

const MUSCLE_OPTIONS = [{ value: 'all', label: 'All muscles' }, ...MUSCLES] as const;
const EQUIPMENT_OPTIONS = [{ value: 'all', label: 'All equipment' }, ...EQUIPMENT] as const;
const PAGE_SIZE = 60;

type ExerciseBrowserProps = {
  /** Wraps each row in whatever makes it tappable: a link or a button. */
  renderRow: (exercise: Exercise, content: ReactNode) => ReactNode;
  onCreated: (exercise: Exercise) => void;
  /** Exercises to offer first, before anything is typed. */
  recentIds?: string[];
};

export function ExerciseBrowser({ renderRow, onCreated, recentIds = [] }: ExerciseBrowserProps) {
  const { exercises, isPending, isError } = useExercises();
  const [filter, setFilter] = useState(NO_FILTER);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [creating, setCreating] = useState(false);

  const changeFilter = (change: Partial<typeof NO_FILTER>) => {
    setFilter({ ...filter, ...change });
    setLimit(PAGE_SIZE);
  };

  if (creating) {
    return (
      <NewExerciseForm
        initialName={filter.query}
        onCreated={(exercise) => {
          setCreating(false);
          onCreated(exercise);
        }}
        onCancel={() => setCreating(false)}
      />
    );
  }

  const results = searchExercises(exercises, filter);
  const isFiltered = filter.query !== '' || filter.muscle !== 'all' || filter.equipment !== 'all';
  const recent = isFiltered
    ? []
    : recentIds.flatMap((id) => exercises.find((exercise) => exercise.id === id) ?? []);

  return (
    <div>
      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-[2fr_1fr_1fr]">
        <TextField
          className="col-span-2 sm:col-span-1"
          label="Search exercises"
          hideLabel
          type="search"
          placeholder="Search exercises"
          autoComplete="off"
          value={filter.query}
          onChange={(event) => changeFilter({ query: event.target.value })}
        />
        <SelectField
          label="Muscle"
          hideLabel
          options={MUSCLE_OPTIONS}
          value={filter.muscle}
          onChange={(muscle) => changeFilter({ muscle })}
        />
        <SelectField
          label="Equipment"
          hideLabel
          options={EQUIPMENT_OPTIONS}
          value={filter.equipment}
          onChange={(equipment) => changeFilter({ equipment })}
        />
      </div>

      {isPending && <Loading label="Loading exercises" />}
      {isError && (
        <ErrorMessage>Some exercises couldn’t be loaded. Check your connection.</ErrorMessage>
      )}

      {recent.length > 0 && (
        <section className="mb-6">
          <h3 className="mb-1 text-lg">Recent</h3>
          <ExerciseList exercises={recent} renderRow={renderRow} />
        </section>
      )}

      {!isPending && (
        <section>
          {recent.length > 0 && <h3 className="mb-1 text-lg">All exercises</h3>}
          <ExerciseList exercises={results.slice(0, limit)} renderRow={renderRow} />
          {results.length > limit && (
            <Button className="mt-4 w-full" onClick={() => setLimit(limit + PAGE_SIZE)}>
              Show more ({results.length - limit} left)
            </Button>
          )}
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
            <p>
              {results.length === 0
                ? 'No exercise matches that search.'
                : 'Not the move you’re looking for?'}
            </p>
            <Button onClick={() => setCreating(true)}>Add your own</Button>
          </div>
        </section>
      )}
    </div>
  );
}

type ExerciseListProps = Pick<ExerciseBrowserProps, 'renderRow'> & { exercises: Exercise[] };

function ExerciseList({ exercises, renderRow }: ExerciseListProps) {
  return (
    <ul className="border-t border-rule">
      {exercises.map((exercise) => (
        <li key={exercise.id} className="border-b border-rule">
          {renderRow(
            exercise,
            <>
              <span className="text-lg leading-tight font-semibold condensed">{exercise.name}</span>
              <span className="shrink-0 text-right text-sm text-ink-soft">
                {muscleLabel(exercise.muscle)}, {equipmentLabel(exercise.equipment).toLowerCase()}
              </span>
            </>,
          )}
        </li>
      ))}
    </ul>
  );
}

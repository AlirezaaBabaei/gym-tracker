import { useState } from 'react';
import { cn } from '@/shared/lib/cn';
import type { WeightUnit } from '@/shared/lib/units';
import type { DraftSet, SetValues } from '../draft';
import { parseReps, parseWeight } from '../setInput';

type SetRowProps = {
  number: number;
  set: DraftSet;
  /** What was lifted last time, ready to show. */
  last: string | null;
  /** Used for any box left empty when the set is ticked. */
  suggestion: SetValues;
  unit: WeightUnit;
  weightOptional: boolean;
  onEdit: (values: Partial<SetValues>) => void;
  onComplete: (values: SetValues) => void;
  onReopen: () => void;
};

export const setGridStyles =
  'grid grid-cols-[1.5rem_minmax(0,1fr)_5rem_4rem_3rem] items-center gap-2';

const inputStyles =
  'condensed h-12 w-full rounded-sm border px-1 text-center text-2xl font-semibold tabular-nums ' +
  'placeholder:font-normal';

export function SetRow({
  number,
  set,
  last,
  suggestion,
  unit,
  weightOptional,
  onEdit,
  onComplete,
  onReopen,
}: SetRowProps) {
  const [problem, setProblem] = useState<string | null>(null);

  const edit = (values: Partial<SetValues>) => {
    setProblem(null);
    onEdit(values);
  };

  const complete = () => {
    const weight = set.weight.trim() || suggestion.weight || (weightOptional ? '0' : '');
    const reps = set.reps.trim() || suggestion.reps;
    if (parseWeight(weight) === null) {
      setProblem(weight ? `“${weight}” isn’t a weight.` : 'Enter the weight first.');
    } else if (parseReps(reps) === null) {
      setProblem(reps ? 'Reps must be a whole number, 1 or more.' : 'Enter your reps first.');
    } else {
      setProblem(null);
      onComplete({ weight, reps });
    }
  };

  const inputColors = set.done
    ? 'border-transparent bg-transparent text-on-mark'
    : 'border-field bg-sheet hover:border-ink';

  return (
    <li>
      <form
        noValidate
        aria-label={`Set ${number}`}
        className={cn(setGridStyles, 'rounded-sm py-1 pl-2', set.done && 'bg-mark text-on-mark')}
        onSubmit={(event) => {
          event.preventDefault();
          if (set.done) onReopen();
          else complete();
        }}
      >
        <span className="text-lg font-semibold condensed tabular-nums">{number}</span>
        <span
          className={cn(
            'truncate text-lg condensed tabular-nums',
            set.done ? 'text-on-mark' : 'text-ink-soft',
          )}
        >
          {last ?? '–'}
        </span>
        <input
          aria-label={`Weight in ${unit}, set ${number}`}
          className={cn(inputStyles, inputColors)}
          inputMode="decimal"
          autoComplete="off"
          enterKeyHint="done"
          placeholder={suggestion.weight}
          value={set.weight}
          onChange={(event) => edit({ weight: event.target.value })}
          onFocus={(event) => event.target.select()}
        />
        <input
          aria-label={`Reps, set ${number}`}
          className={cn(inputStyles, inputColors)}
          inputMode="numeric"
          autoComplete="off"
          enterKeyHint="done"
          placeholder={suggestion.reps}
          value={set.reps}
          onChange={(event) => edit({ reps: event.target.value })}
          onFocus={(event) => event.target.select()}
        />
        <button
          type="submit"
          aria-pressed={set.done}
          aria-label={`Set ${number} done`}
          className={cn(
            'grid size-12 place-items-center rounded-sm',
            !set.done && 'border border-field text-field hover:bg-mark hover:text-on-mark',
          )}
        >
          <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
            <path d="M4 11.5 9 16.5 18 6" fill="none" stroke="currentColor" strokeWidth="3" />
          </svg>
        </button>
      </form>
      {problem && (
        <p role="alert" className="py-1 pl-10 text-sm font-medium text-danger">
          {problem}
        </p>
      )}
    </li>
  );
}

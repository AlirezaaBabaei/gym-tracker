import { useState } from 'react';
import { cn } from '@/shared/lib/cn';
import type { WeightUnit } from '@/shared/lib/units';
import { PenTick, RecordRing } from '@/shared/ui/PenMarks';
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
  /** Heavier than this exercise has ever been lifted before. */
  isRecord: boolean;
  onEdit: (values: Partial<SetValues>) => void;
  onComplete: (values: SetValues) => void;
  onReopen: () => void;
};

/** The first column is the page margin; the row runs to the right edge of the page. */
export const setGridStyles =
  'grid grid-cols-[calc(var(--spacing)*8)_minmax(0,1fr)_calc(var(--spacing)*15)_calc(var(--spacing)*11)_calc(var(--spacing)*8)]';

const inputStyles =
  'h-8 w-full min-w-0 border-[1.5px] text-center font-pen text-number text-pen outline-offset-0';

export function SetRow({
  number,
  set,
  last,
  suggestion,
  unit,
  weightOptional,
  isRecord,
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

  const inputColors = set.done ? 'border-transparent bg-transparent' : 'border-pen bg-box';

  return (
    <li>
      <form
        noValidate
        aria-label={`Set ${number}`}
        className={setGridStyles}
        onSubmit={(event) => {
          event.preventDefault();
          if (set.done) onReopen();
          else complete();
        }}
      >
        <span className="text-center font-pen text-number text-pen">{number}</span>
        <span className="self-end truncate pl-2 text-sm">{last ?? '–'}</span>
        <span className="relative px-0.5">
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
          {isRecord && <RecordRing className="inset-0 size-full" />}
        </span>
        <span className="px-0.5">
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
        </span>
        <button
          type="submit"
          aria-pressed={set.done}
          aria-label={`Set ${number} done`}
          className="group grid size-8 place-items-center text-pen outline-offset-[-2px]"
        >
          {set.done ? (
            <PenTick />
          ) : (
            <span className="size-4 border-[1.5px] border-print bg-box group-hover:border-[2.5px] group-hover:border-pen" />
          )}
        </button>
      </form>
      {problem && (
        <p role="alert" className="pl-10 font-semibold text-red-pen">
          {problem}
        </p>
      )}
    </li>
  );
}

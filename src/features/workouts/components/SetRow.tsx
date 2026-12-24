import Check from '@mui/icons-material/Check';
import DeleteOutline from '@mui/icons-material/DeleteOutlined';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import InputBase from '@mui/material/InputBase';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useState, type ComponentProps } from 'react';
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
  /** Heavier than this exercise has ever been lifted before. */
  isRecord: boolean;
  onEdit: (values: Partial<SetValues>) => void;
  onComplete: (values: SetValues) => void;
  onReopen: () => void;
  /** Missing for the only set of an exercise, which can’t be removed on its own. */
  onRemove?: (() => void) | undefined;
};

export const setGridStyles = {
  display: 'grid',
  gridTemplateColumns: '32px 26px minmax(0, 1fr) 78px 54px 44px',
  alignItems: 'center',
  gap: 0.5,
};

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
  onRemove,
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

  return (
    <li>
      <Box
        component="form"
        noValidate
        aria-label={`Set ${number}`}
        sx={[
          setGridStyles,
          { py: 0.5, borderRadius: 1 },
          set.done && { bgcolor: 'picture.ground', color: 'picture.ink' },
        ]}
        onSubmit={(event) => {
          event.preventDefault();
          if (set.done) onReopen();
          else complete();
        }}
      >
        {/* On the far side from the tick, so one is never hit for the other. */}
        {onRemove ? (
          <Tooltip title={`Remove set ${number}`} disableInteractive>
            <IconButton onClick={onRemove} sx={{ width: 32, height: 44, color: 'inherit' }}>
              <DeleteOutline fontSize="small" />
            </IconButton>
          </Tooltip>
        ) : (
          <span />
        )}
        <Typography sx={{ fontWeight: 700 }}>{number}</Typography>
        <Typography noWrap color={set.done ? 'inherit' : 'textSecondary'}>
          {last ?? '–'}
        </Typography>
        <NumberInput
          done={set.done}
          highlight={isRecord}
          value={set.weight}
          placeholder={suggestion.weight}
          onChange={(event) => edit({ weight: event.target.value })}
          inputProps={{ 'aria-label': `Weight in ${unit}, set ${number}`, inputMode: 'decimal' }}
        />
        <NumberInput
          done={set.done}
          value={set.reps}
          placeholder={suggestion.reps}
          onChange={(event) => edit({ reps: event.target.value })}
          inputProps={{ 'aria-label': `Reps, set ${number}`, inputMode: 'numeric' }}
        />
        <IconButton
          type="submit"
          aria-pressed={set.done}
          aria-label={`Set ${number} done`}
          sx={[
            { width: 44, height: 44, border: '2px solid', borderColor: 'divider' },
            { '&:hover': { borderColor: 'primary.main', color: 'primary.main' } },
            set.done && {
              '&, &:hover': { bgcolor: '#12483f', borderColor: '#12483f', color: '#fff' },
            },
          ]}
        >
          <Check />
        </IconButton>
      </Box>
      {problem && (
        <Typography role="alert" color="error" sx={{ pl: 5, py: 0.5, fontWeight: 500 }}>
          {problem}
        </Typography>
      )}
    </li>
  );
}

type NumberInputProps = Pick<
  ComponentProps<typeof InputBase>,
  'value' | 'placeholder' | 'onChange'
> & {
  done: boolean;
  highlight?: boolean;
  inputProps: Record<string, string>;
};

function NumberInput({ done, highlight = false, inputProps, ...props }: NumberInputProps) {
  return (
    <InputBase
      {...props}
      autoComplete="off"
      onFocus={(event) => event.target.select()}
      slotProps={{ input: { ...inputProps, enterKeyHint: 'done' } }}
      sx={[
        (theme) => ({
          ...theme.typography.h4,
          height: 48,
          color: 'inherit',
          border: '1.5px solid',
          borderColor: 'text.secondary',
          borderRadius: '10px',
          '&.Mui-focused': { borderColor: 'primary.main', boxShadow: '0 0 0 1.5px currentColor' },
          '& input': { textAlign: 'center', p: 0, fontVariantNumeric: 'tabular-nums' },
          '& input::placeholder': { color: 'text.secondary', opacity: 1, fontWeight: 500 },
        }),
        done && { borderColor: 'transparent' },
        highlight && { bgcolor: 'secondary.main', color: 'secondary.contrastText' },
      ]}
    />
  );
}

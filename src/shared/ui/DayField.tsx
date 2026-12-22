import TextField from '@mui/material/TextField';
import { useState } from 'react';
import { toDay } from '@/shared/lib/dates';

const EARLIEST = '2000-01-01';

type DayFieldProps = {
  /** A day such as "2026-12-21". */
  value: string;
  onChange: (day: string) => void;
};

/** Picks today or an earlier day. A half-typed or future date is never passed on. */
export function DayField({ value, onChange }: DayFieldProps) {
  // Holds what is being typed until the field is left.
  const [typed, setTyped] = useState<string | null>(null);
  const today = toDay(new Date());
  const isAllowed = (day: string) => day >= EARLIEST && day <= today;

  return (
    <TextField
      type="date"
      label="Date"
      value={typed ?? value}
      onChange={(event) => {
        setTyped(event.target.value);
        if (isAllowed(event.target.value)) onChange(event.target.value);
      }}
      onBlur={() => setTyped(null)}
      error={typed !== null && !isAllowed(typed)}
      helperText={typed && typed > today ? 'Pick today or an earlier day.' : undefined}
      slotProps={{ htmlInput: { min: EARLIEST, max: today }, inputLabel: { shrink: true } }}
    />
  );
}

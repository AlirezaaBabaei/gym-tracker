import { useId, type ComponentProps, type ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

const controlStyles = 'h-8 w-full min-w-0 border-[1.5px] border-pen bg-box px-2 text-base text-pen';

type LabelProps = { label: string; hint?: ReactNode; hideLabel?: boolean };

function FieldLabel({ id, label, hideLabel }: { id: string } & Omit<LabelProps, 'hint'>) {
  return (
    <label htmlFor={id} className={cn('text-sm font-semibold', hideLabel && 'sr-only')}>
      {label}
    </label>
  );
}

export function TextField({
  label,
  hint,
  hideLabel = false,
  className,
  ...props
}: ComponentProps<'input'> & LabelProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  return (
    <div className={cn('grid', className)}>
      <FieldLabel id={id} label={label} hideLabel={hideLabel} />
      <input
        id={id}
        className={cn(controlStyles, 'font-pen text-line')}
        aria-describedby={hint ? hintId : undefined}
        {...props}
      />
      {hint && (
        <p id={hintId} className="text-sm">
          {hint}
        </p>
      )}
    </div>
  );
}

type SelectFieldProps<T extends string> = Omit<LabelProps, 'hint'> & {
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  className?: string;
};

export function SelectField<T extends string>({
  label,
  hideLabel = false,
  value,
  options,
  onChange,
  className,
}: SelectFieldProps<T>) {
  const id = useId();
  return (
    <div className={cn('grid', className)}>
      <FieldLabel id={id} label={label} hideLabel={hideLabel} />
      <select
        id={id}
        className={controlStyles}
        value={value}
        onChange={(event) => {
          const next = options.find((option) => option.value === event.target.value);
          if (next) onChange(next.value);
        }}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

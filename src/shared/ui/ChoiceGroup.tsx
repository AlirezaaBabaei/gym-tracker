import { useId } from 'react';

type ChoiceGroupProps<T extends string> = {
  legend: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
};

/** A row of radio buttons drawn as joined segments. */
export function ChoiceGroup<T extends string>({
  legend,
  value,
  options,
  onChange,
}: ChoiceGroupProps<T>) {
  const name = useId();
  return (
    <fieldset>
      <legend className="sr-only">{legend}</legend>
      <div className="inline-flex border-[1.5px] border-pen bg-box">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex h-8 cursor-pointer items-center border-l-[1.5px] border-pen px-2 font-semibold text-pen first:border-l-0 has-checked:bg-cover has-checked:text-on-cover has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-pen"
          >
            <input
              type="radio"
              className="sr-only"
              name={name}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

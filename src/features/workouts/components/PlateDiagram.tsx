import type { WeightUnit } from '@/shared/lib/units';
import { platesPerSide } from '../plates';

type PlateSize = { height: number; width: number };

/** Drawn sizes in pixels, roughly to scale. */
const SIZES: Record<WeightUnit, Record<number, PlateSize>> = {
  kg: {
    25: { height: 38, width: 10 },
    20: { height: 38, width: 8 },
    15: { height: 33, width: 7 },
    10: { height: 27, width: 6 },
    5: { height: 20, width: 5 },
    2.5: { height: 15, width: 4 },
    1.25: { height: 11, width: 3 },
  },
  lb: {
    45: { height: 38, width: 9 },
    35: { height: 33, width: 8 },
    25: { height: 27, width: 7 },
    10: { height: 20, width: 5 },
    5: { height: 15, width: 4 },
    2.5: { height: 11, width: 3 },
  },
};

const HEIGHT = 40;
const MIDDLE = HEIGHT / 2;
const COLLAR = 20;
const GAP = 3;

/** A pen sketch of one end of the bar, loaded for the given weight. */
export function PlateDiagram({ weight, unit }: { weight: number; unit: WeightUnit }) {
  const plates = platesPerSide(weight, unit);
  if (!plates) return null;

  const sizes = plates.flatMap((plate) => SIZES[unit][plate] ?? []);
  const offsets = sizes.map((_, index) =>
    sizes.slice(0, index).reduce((total, size) => total + size.width + GAP, COLLAR + GAP),
  );
  const platesEnd = sizes.reduce((total, size) => total + size.width + GAP, COLLAR + GAP);
  const width = platesEnd + 16;

  return (
    <p className="flex items-center gap-2">
      <svg
        width={width}
        height={HEIGHT}
        viewBox={`0 0 ${width} ${HEIGHT}`}
        aria-hidden="true"
        className="fill-box stroke-pen"
        strokeWidth={1.5}
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <path d={`M1 ${MIDDLE}H${COLLAR}`} strokeWidth={2} />
        <path d={`M${COLLAR} ${MIDDLE - 3}H${width - 1}V${MIDDLE + 3}H${COLLAR}Z`} />
        <path d={`M${COLLAR} ${MIDDLE - 7}V${MIDDLE + 7}`} strokeWidth={2.5} />
        {sizes.map((size, index) => (
          <rect
            key={index}
            x={offsets[index]}
            y={MIDDLE - size.height / 2}
            width={size.width}
            height={size.height}
            rx={1}
          />
        ))}
      </svg>
      <span className="text-sm">
        {plates.length === 0 ? 'Empty bar' : `${plates.join(' + ')} ${unit} each side`}
      </span>
    </p>
  );
}

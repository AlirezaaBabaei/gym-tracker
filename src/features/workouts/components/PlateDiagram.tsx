import type { WeightUnit } from '@/shared/lib/units';
import { platesPerSide } from '../plates';

type PlateLook = { color: string; height: number; width: number };

const RED = '#c8322b';
const BLUE = '#2a5fa8';
const YELLOW = '#f5c518';
const GREEN = '#3a8a4b';
const WHITE = '#f4f4f0';
const STEEL = '#8b918a';

/** Competition plate colours, with heights roughly to scale. */
const LOOKS: Record<WeightUnit, Record<number, PlateLook>> = {
  kg: {
    25: { color: RED, height: 40, width: 9 },
    20: { color: BLUE, height: 40, width: 8 },
    15: { color: YELLOW, height: 35, width: 7 },
    10: { color: GREEN, height: 29, width: 6 },
    5: { color: WHITE, height: 21, width: 5 },
    2.5: { color: RED, height: 17, width: 4 },
    1.25: { color: STEEL, height: 14, width: 3 },
  },
  lb: {
    45: { color: BLUE, height: 40, width: 8 },
    35: { color: YELLOW, height: 35, width: 7 },
    25: { color: GREEN, height: 29, width: 7 },
    10: { color: WHITE, height: 22, width: 5 },
    5: { color: STEEL, height: 17, width: 4 },
    2.5: { color: STEEL, height: 14, width: 3 },
  },
};

const HEIGHT = 40;
const SHAFT = 26;
const SLEEVE = 74;

/** One end of the bar, loaded for the given weight. */
export function PlateDiagram({ weight, unit }: { weight: number; unit: WeightUnit }) {
  const plates = platesPerSide(weight, unit);
  if (!plates) return null;

  const looks = plates.flatMap((plate) => LOOKS[unit][plate] ?? []);
  const offsets = looks.map((_, index) =>
    looks.slice(0, index).reduce((total, look) => total + look.width + 1, SHAFT + 5),
  );
  const platesEnd = SHAFT + 5 + looks.reduce((total, look) => total + look.width + 1, 0);
  const width = Math.max(SHAFT + SLEEVE, platesEnd + 8);

  return (
    <p className="flex items-center gap-3 text-sm">
      <svg width={width} height={HEIGHT} viewBox={`0 0 ${width} ${HEIGHT}`} aria-hidden="true">
        <rect y={18.5} width={SHAFT} height={3} fill={STEEL} />
        <rect x={SHAFT} y={17} width={width - SHAFT} height={6} fill={STEEL} />
        <rect x={SHAFT} y={13} width={4} height={14} fill={STEEL} />
        {looks.map((look, index) => (
          <rect
            key={index}
            x={offsets[index]}
            y={(HEIGHT - look.height) / 2 + 0.5}
            width={look.width}
            height={look.height - 1}
            fill={look.color}
            stroke="#161816"
            strokeOpacity={0.45}
          />
        ))}
      </svg>
      <span>{plates.length === 0 ? 'Empty bar' : `${plates.join(' + ')} ${unit} each side`}</span>
    </p>
  );
}

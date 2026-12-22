import type { WeightUnit } from '@/shared/lib/units';

const BAR: Record<WeightUnit, number> = { kg: 20, lb: 45 };

const PLATES: Record<WeightUnit, number[]> = {
  kg: [25, 20, 15, 10, 5, 2.5, 1.25],
  lb: [45, 35, 25, 10, 5, 2.5],
};

/**
 * The plates to load on each side of a standard bar, heaviest first.
 * Null when the weight is below the bar or can't be made exactly.
 */
export function platesPerSide(weight: number, unit: WeightUnit): number[] | null {
  let remaining = (weight - BAR[unit]) / 2;
  if (remaining < 0) return null;

  const plates: number[] = [];
  for (const plate of PLATES[unit]) {
    while (remaining >= plate) {
      plates.push(plate);
      remaining -= plate;
    }
  }
  return remaining === 0 ? plates : null;
}

/** Weights are always stored in kilograms and converted at the edges. */
export type WeightUnit = 'kg' | 'lb';

const KG_PER_LB = 0.45359237;

export function toKg(value: number, unit: WeightUnit): number {
  const kg = unit === 'kg' ? value : value * KG_PER_LB;
  return Math.round(kg * 1000) / 1000;
}

export function fromKg(kg: number, unit: WeightUnit): number {
  const value = unit === 'kg' ? kg : kg / KG_PER_LB;
  return Math.round(value * 100) / 100;
}

const formatter = new Intl.NumberFormat('en', { maximumFractionDigits: 2 });

/** The number alone, for tables that name the unit in their heading. */
export function formatWeight(kg: number, unit: WeightUnit): string {
  return formatter.format(fromKg(kg, unit));
}

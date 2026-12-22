export const MUSCLES = [
  { value: 'chest', label: 'Chest' },
  { value: 'back', label: 'Back' },
  { value: 'shoulders', label: 'Shoulders' },
  { value: 'biceps', label: 'Biceps' },
  { value: 'triceps', label: 'Triceps' },
  { value: 'forearms', label: 'Forearms' },
  { value: 'quads', label: 'Quads' },
  { value: 'hamstrings', label: 'Hamstrings' },
  { value: 'glutes', label: 'Glutes' },
  { value: 'adductors', label: 'Adductors' },
  { value: 'calves', label: 'Calves' },
  { value: 'abs', label: 'Abs' },
  { value: 'neck', label: 'Neck' },
] as const;

export const EQUIPMENT = [
  { value: 'barbell', label: 'Barbell' },
  { value: 'dumbbell', label: 'Dumbbell' },
  { value: 'machine', label: 'Machine' },
  { value: 'smith', label: 'Smith machine' },
  { value: 'cable', label: 'Cable' },
  { value: 'bodyweight', label: 'Bodyweight' },
  { value: 'ez-bar', label: 'EZ bar' },
  { value: 'kettlebell', label: 'Kettlebell' },
  { value: 'bands', label: 'Bands' },
  { value: 'other', label: 'Other' },
] as const;

export type Muscle = (typeof MUSCLES)[number]['value'];
export type Equipment = (typeof EQUIPMENT)[number]['value'];

export type Exercise = {
  id: string;
  name: string;
  muscle: Muscle;
  equipment: Equipment;
  /** True for moves the user added themselves. */
  custom?: boolean;
};

export type NewExercise = Pick<Exercise, 'name' | 'muscle' | 'equipment'>;

export function muscleLabel(muscle: Muscle): string {
  return MUSCLES.find((option) => option.value === muscle)?.label ?? muscle;
}

export function equipmentLabel(equipment: Equipment): string {
  return EQUIPMENT.find((option) => option.value === equipment)?.label ?? equipment;
}

/** Moves that make sense with no weight entered. */
export function isWeightOptional(equipment: Equipment): boolean {
  return equipment === 'bodyweight' || equipment === 'bands' || equipment === 'other';
}

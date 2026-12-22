import { moveToDay } from '@/shared/lib/dates';
import { formatWeight, type WeightUnit } from '@/shared/lib/units';

export type WorkoutSet = {
  id: string;
  /** 0 means no added weight, such as a bodyweight pull-up. */
  weightKg: number;
  reps: number;
};

export type WorkoutExercise = {
  id: string;
  exerciseId: string;
  /** Kept with the workout, so history survives a deleted or renamed exercise. */
  exerciseName: string;
  sets: WorkoutSet[];
};

export type Workout = {
  id: string;
  name: string;
  startedAt: string;
  finishedAt: string;
  exercises: WorkoutExercise[];
};

/** Changes the day a workout started, and keeps its time of day and duration. */
export function moveWorkoutToDay(workout: Workout, day: string): Workout {
  const startedAt = moveToDay(workout.startedAt, day);
  const duration = Date.parse(workout.finishedAt) - Date.parse(workout.startedAt);
  return {
    ...workout,
    startedAt,
    finishedAt: new Date(Date.parse(startedAt) + duration).toISOString(),
  };
}

/** "60 × 8", or "8 reps" when no weight was used. */
export function formatSet(set: Pick<WorkoutSet, 'weightKg' | 'reps'>, unit: WeightUnit): string {
  if (set.weightKg === 0) return `${set.reps} ${set.reps === 1 ? 'rep' : 'reps'}`;
  return `${formatWeight(set.weightKg, unit)} × ${set.reps}`;
}

export function countSets(workout: Workout): number {
  return workout.exercises.reduce((total, exercise) => total + exercise.sets.length, 0);
}

export function totalVolumeKg(sets: WorkoutSet[]): number {
  return sets.reduce((total, set) => total + set.weightKg * set.reps, 0);
}

/** The sets from the most recent workout that included this exercise. */
export function lastSetsOf(workouts: Workout[], exerciseId: string): WorkoutSet[] {
  let latest: Workout | undefined;
  for (const workout of workouts) {
    const included = workout.exercises.some((exercise) => exercise.exerciseId === exerciseId);
    if (included && (!latest || workout.startedAt > latest.startedAt)) latest = workout;
  }
  return (latest?.exercises ?? [])
    .filter((exercise) => exercise.exerciseId === exerciseId)
    .flatMap((exercise) => exercise.sets);
}

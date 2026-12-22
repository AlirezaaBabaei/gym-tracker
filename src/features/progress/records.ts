import { totalVolumeKg, type Workout, type WorkoutSet } from '@/features/workouts/workout';

/** One workout's worth of a single exercise. */
export type ExerciseSession = { workoutId: string; date: string; sets: WorkoutSet[] };

export type SetRecord = { set: WorkoutSet; date: string };

export type ExerciseRecords = {
  heaviest: SetRecord | null;
  /** The set with the best estimated one-rep max. */
  strongest: SetRecord | null;
  mostReps: SetRecord | null;
};

/** The formula drifts too far from reality on longer sets. */
const MAX_REPS_FOR_ESTIMATE = 12;

/** Epley formula. Null when the set can't give a sensible estimate. */
export function estimateOneRepMaxKg({ weightKg, reps }: WorkoutSet): number | null {
  if (weightKg === 0 || reps > MAX_REPS_FOR_ESTIMATE) return null;
  return reps === 1 ? weightKg : weightKg * (1 + reps / 30);
}

/** Every session of an exercise, oldest first. */
export function sessionsOf(workouts: Workout[], exerciseId: string): ExerciseSession[] {
  return workouts
    .map((workout) => ({
      workoutId: workout.id,
      date: workout.startedAt,
      sets: workout.exercises
        .filter((exercise) => exercise.exerciseId === exerciseId)
        .flatMap((exercise) => exercise.sets),
    }))
    .filter((session) => session.sets.length > 0)
    .sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
}

/** The first set to reach the highest score, so a tie keeps the older record. */
function bestSet(
  sessions: ExerciseSession[],
  score: (set: WorkoutSet) => number | null,
): SetRecord | null {
  let best: SetRecord | null = null;
  let bestScore = 0;
  for (const { date, sets } of sessions) {
    for (const set of sets) {
      const value = score(set) ?? 0;
      if (value > bestScore) {
        best = { set, date };
        bestScore = value;
      }
    }
  }
  return best;
}

export function recordsOf(sessions: ExerciseSession[]): ExerciseRecords {
  return {
    heaviest: bestSet(sessions, (set) => set.weightKg),
    strongest: bestSet(sessions, estimateOneRepMaxKg),
    // Weight is far too small a part of the score to do more than settle a tie.
    mostReps: bestSet(sessions, (set) => set.reps + set.weightKg / 1e6),
  };
}

/**
 * The ids of sets in this workout that beat everything before it. The first
 * time an exercise is done sets a baseline, not a record.
 */
export function newRecordSetIds(workout: Workout, workouts: Workout[]): Set<string> {
  const earlier = workouts.filter(
    (other) =>
      other.id !== workout.id && Date.parse(other.startedAt) < Date.parse(workout.startedAt),
  );
  const ids = new Set<string>();

  for (const exerciseId of new Set(workout.exercises.map((exercise) => exercise.exerciseId))) {
    const before = recordsOf(sessionsOf(earlier, exerciseId));
    if (!before.mostReps) continue;
    const today = recordsOf(sessionsOf([workout], exerciseId));

    if (today.heaviest && today.heaviest.set.weightKg > (before.heaviest?.set.weightKg ?? 0)) {
      ids.add(today.heaviest.set.id);
    }
    const oneRepMax = (record: SetRecord | null) =>
      (record && estimateOneRepMaxKg(record.set)) ?? 0;
    if (today.strongest && oneRepMax(today.strongest) > oneRepMax(before.strongest)) {
      ids.add(today.strongest.set.id);
    }
    // More reps is only a record when weight never comes into it.
    const isBodyweight = !before.heaviest && !today.heaviest;
    if (isBodyweight && today.mostReps && today.mostReps.set.reps > before.mostReps.set.reps) {
      ids.add(today.mostReps.set.id);
    }
  }
  return ids;
}

export type Metric = 'one-rep-max' | 'heaviest' | 'volume' | 'reps';

/** A single number for a session, or null when it has none for this metric. */
export function measureSession(session: ExerciseSession, metric: Metric): number | null {
  switch (metric) {
    case 'one-rep-max': {
      const estimates = session.sets.flatMap((set) => estimateOneRepMaxKg(set) ?? []);
      return estimates.length > 0 ? Math.max(...estimates) : null;
    }
    case 'heaviest':
      return Math.max(...session.sets.map((set) => set.weightKg)) || null;
    case 'volume':
      return totalVolumeKg(session.sets) || null;
    case 'reps':
      return Math.max(...session.sets.map((set) => set.reps));
  }
}

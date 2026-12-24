import type { Equipment, Exercise } from '@/features/exercises/exercise';
import { newId } from '@/shared/lib/newId';
import { fromKg, toKg, type WeightUnit } from '@/shared/lib/units';
import { parseReps, parseWeight } from './setInput';
import { moveWorkoutToDay, type Workout } from './workout';

/** Weight and reps stay as typed until the workout is finished. */
export type DraftSet = { id: string; weight: string; reps: string; done: boolean };

export type DraftExercise = {
  id: string;
  exerciseId: string;
  exerciseName: string;
  equipment: Equipment;
  sets: DraftSet[];
};

/** The workout in progress. */
export type Draft = {
  id: string;
  name: string;
  startedAt: string;
  /** Set when the workout is logged for another day than it was started on. */
  day?: string;
  /** Fixed at the start, so changing the setting mid-workout can't change typed numbers. */
  unit: WeightUnit;
  exercises: DraftExercise[];
};

export type SetValues = Pick<DraftSet, 'weight' | 'reps'>;

const DEFAULT_SET_COUNT = 3;

function emptySet(): DraftSet {
  return { id: newId(), weight: '', reps: '', done: false };
}

function defaultName(date: Date): string {
  const hour = date.getHours();
  if (hour < 12) return 'Morning workout';
  if (hour < 17) return 'Afternoon workout';
  return 'Evening workout';
}

export function createDraft(unit: WeightUnit, now = new Date()): Draft {
  return {
    id: newId(),
    name: defaultName(now),
    startedAt: now.toISOString(),
    unit,
    exercises: [],
  };
}

export type RepeatOptions = {
  /** Type in that workout's weights and reps, or leave every set empty. */
  fillIn: boolean;
  equipmentOf: (exerciseId: string) => Equipment;
};

/** A new workout with the exercises and number of sets of an earlier one. No set is ticked. */
export function repeatWorkout(
  workout: Workout,
  unit: WeightUnit,
  { fillIn, equipmentOf }: RepeatOptions,
  now = new Date(),
): Draft {
  return {
    ...createDraft(unit, now),
    name: workout.name,
    exercises: workout.exercises.map(({ exerciseId, exerciseName, sets }) => ({
      id: newId(),
      exerciseId,
      exerciseName,
      equipment: equipmentOf(exerciseId),
      sets: sets.map((set) =>
        fillIn
          ? { ...emptySet(), weight: String(fromKg(set.weightKg, unit)), reps: String(set.reps) }
          : emptySet(),
      ),
    })),
  };
}

export function addExercise(draft: Draft, exercise: Exercise, setCount?: number): Draft {
  const added: DraftExercise = {
    id: newId(),
    exerciseId: exercise.id,
    exerciseName: exercise.name,
    equipment: exercise.equipment,
    sets: Array.from({ length: setCount || DEFAULT_SET_COUNT }, emptySet),
  };
  return { ...draft, exercises: [...draft.exercises, added] };
}

export function removeExercise(draft: Draft, exerciseId: string): Draft {
  return { ...draft, exercises: draft.exercises.filter((exercise) => exercise.id !== exerciseId) };
}

/** Follows a new name given to one of the user's own exercises. */
export function renameExercise(draft: Draft, exerciseId: string, name: string): Draft {
  return {
    ...draft,
    exercises: draft.exercises.map((exercise) =>
      exercise.exerciseId === exerciseId ? { ...exercise, exerciseName: name } : exercise,
    ),
  };
}

/** Moves an exercise one place up (-1) or down (1). At either end it stays put. */
export function moveExercise(draft: Draft, exerciseId: string, step: -1 | 1): Draft {
  const index = draft.exercises.findIndex((exercise) => exercise.id === exerciseId);
  const exercise = draft.exercises[index];
  const target = index + step;
  if (!exercise || target < 0 || target >= draft.exercises.length) return draft;
  return {
    ...draft,
    exercises: draft.exercises.toSpliced(index, 1).toSpliced(target, 0, exercise),
  };
}

function updateSets(
  draft: Draft,
  exerciseId: string,
  update: (sets: DraftSet[]) => DraftSet[],
): Draft {
  return {
    ...draft,
    exercises: draft.exercises.map((exercise) =>
      exercise.id === exerciseId ? { ...exercise, sets: update(exercise.sets) } : exercise,
    ),
  };
}

export function addSet(draft: Draft, exerciseId: string): Draft {
  return updateSets(draft, exerciseId, (sets) => [...sets, emptySet()]);
}

export function removeSet(draft: Draft, exerciseId: string, setId: string): Draft {
  return updateSets(draft, exerciseId, (sets) => sets.filter((set) => set.id !== setId));
}

/** Puts a removed set back where it was. */
export function restoreSet(draft: Draft, exerciseId: string, set: DraftSet, index: number): Draft {
  return updateSets(draft, exerciseId, (sets) => sets.toSpliced(index, 0, set));
}

/** Changing a ticked set unticks it, so a half-typed number is never saved. */
export function editSet(
  draft: Draft,
  exerciseId: string,
  setId: string,
  values: Partial<SetValues>,
): Draft {
  return updateSets(draft, exerciseId, (sets) =>
    sets.map((set) => (set.id === setId ? { ...set, ...values, done: false } : set)),
  );
}

export function completeSet(
  draft: Draft,
  exerciseId: string,
  setId: string,
  values: SetValues,
): Draft {
  return updateSets(draft, exerciseId, (sets) =>
    sets.map((set) => (set.id === setId ? { ...set, ...values, done: true } : set)),
  );
}

export function reopenSet(draft: Draft, exerciseId: string, setId: string): Draft {
  return editSet(draft, exerciseId, setId, {});
}

export function countDraftSets(draft: Draft): { done: number; typedButNotDone: number } {
  const sets = draft.exercises.flatMap((exercise) => exercise.sets);
  return {
    done: sets.filter((set) => set.done).length,
    typedButNotDone: sets.filter((set) => !set.done && (set.weight || set.reps)).length,
  };
}

/** Keeps ticked sets only, and drops exercises that have none. */
export function toWorkout(draft: Draft, finishedAt = new Date()): Workout {
  const workout: Workout = {
    id: draft.id,
    name: draft.name.trim() || 'Workout',
    startedAt: draft.startedAt,
    finishedAt: finishedAt.toISOString(),
    exercises: draft.exercises
      .map(({ id, exerciseId, exerciseName, sets }) => ({
        id,
        exerciseId,
        exerciseName,
        sets: sets
          .filter((set) => set.done)
          .map((set) => ({
            id: set.id,
            weightKg: toKg(parseWeight(set.weight) ?? 0, draft.unit),
            reps: parseReps(set.reps) ?? 0,
          }))
          .filter((set) => set.reps > 0),
      }))
      .filter((exercise) => exercise.sets.length > 0),
  };
  return draft.day ? moveWorkoutToDay(workout, draft.day) : workout;
}

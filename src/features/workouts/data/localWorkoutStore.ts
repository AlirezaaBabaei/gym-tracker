import { readStorage, writeStorage } from '@/shared/lib/storage';
import type { Workout } from '../workout';
import type { WorkoutStore } from './workoutStore';

const KEY = 'gymtracker.workouts';

function read(): Workout[] {
  const stored = readStorage(KEY);
  return Array.isArray(stored) ? (stored as Workout[]) : [];
}

export function createLocalWorkoutStore(): WorkoutStore {
  return {
    list: () =>
      Promise.resolve(read().sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt))),
    save: async (workout) => {
      const others = read().filter((other) => other.id !== workout.id);
      writeStorage(KEY, [...others, workout]);
    },
    remove: async (workoutId) => {
      const others = read().filter((other) => other.id !== workoutId);
      writeStorage(KEY, others);
    },
    renameExercise: async (exerciseId, name) => {
      const renamed = read().map((workout) => ({
        ...workout,
        exercises: workout.exercises.map((exercise) =>
          exercise.exerciseId === exerciseId ? { ...exercise, exerciseName: name } : exercise,
        ),
      }));
      writeStorage(KEY, renamed);
    },
  };
}

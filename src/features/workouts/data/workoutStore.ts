import { supabase } from '@/shared/db/client';
import type { Workout } from '../workout';
import { createLocalWorkoutStore } from './localWorkoutStore';
import { createSupabaseWorkoutStore } from './supabaseWorkoutStore';

export type WorkoutStore = {
  /** Every finished workout, newest first. */
  list: () => Promise<Workout[]>;
  /** Saving the same workout twice replaces it, so a retry is always safe. */
  save: (workout: Workout) => Promise<void>;
  remove: (workoutId: string) => Promise<void>;
  /** Changes the name an exercise is kept under in every finished workout. */
  renameExercise: (exerciseId: string, name: string) => Promise<void>;
};

export const workoutStore: WorkoutStore = supabase
  ? createSupabaseWorkoutStore(supabase)
  : createLocalWorkoutStore();

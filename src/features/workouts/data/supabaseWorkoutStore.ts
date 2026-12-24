import type { SupabaseConnection } from '@/shared/db/client';
import type { Workout } from '../workout';
import type { WorkoutStore } from './workoutStore';

const PAGE_SIZE = 500;

const COLUMNS = `
  id, name, started_at, finished_at,
  workout_exercises (
    id, position, exercise_id, exercise_name,
    sets ( id, position, weight_kg, reps )
  )
` as const;

export function createSupabaseWorkoutStore(supabase: SupabaseConnection): WorkoutStore {
  async function listPage(from: number): Promise<Workout[]> {
    const { data, error } = await supabase
      .from('workouts')
      .select(COLUMNS)
      .order('started_at', { ascending: false })
      .order('id')
      .order('position', { referencedTable: 'workout_exercises' })
      .order('position', { referencedTable: 'workout_exercises.sets' })
      .range(from, from + PAGE_SIZE - 1);
    if (error) throw error;

    return data.map((workout) => ({
      id: workout.id,
      name: workout.name,
      startedAt: workout.started_at,
      finishedAt: workout.finished_at,
      exercises: workout.workout_exercises.map((exercise) => ({
        id: exercise.id,
        exerciseId: exercise.exercise_id,
        exerciseName: exercise.exercise_name,
        sets: exercise.sets.map((set) => ({
          id: set.id,
          weightKg: set.weight_kg,
          reps: set.reps,
        })),
      })),
    }));
  }

  return {
    async list() {
      const workouts: Workout[] = [];
      let page: Workout[];
      do {
        page = await listPage(workouts.length);
        workouts.push(...page);
      } while (page.length === PAGE_SIZE);
      return workouts;
    },

    async save(workout) {
      const { error } = await supabase.rpc('save_workout', {
        workout: {
          id: workout.id,
          name: workout.name,
          started_at: workout.startedAt,
          finished_at: workout.finishedAt,
          exercises: workout.exercises.map((exercise) => ({
            id: exercise.id,
            exercise_id: exercise.exerciseId,
            exercise_name: exercise.exerciseName,
            sets: exercise.sets.map((set) => ({
              id: set.id,
              weight_kg: set.weightKg,
              reps: set.reps,
            })),
          })),
        },
      });
      if (error) throw error;
    },

    async remove(workoutId) {
      const { error } = await supabase.from('workouts').delete().eq('id', workoutId);
      if (error) throw error;
    },

    async renameExercise(exerciseId, name) {
      const { error } = await supabase
        .from('workout_exercises')
        .update({ exercise_name: name })
        .eq('exercise_id', exerciseId);
      if (error) throw error;
    },
  };
}

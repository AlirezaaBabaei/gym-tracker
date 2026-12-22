import { supabase, type SupabaseConnection } from '@/shared/db/client';
import { readStorage, writeStorage } from '@/shared/lib/storage';
import type { Equipment, Exercise, Muscle } from '../exercise';

export type CustomExerciseStore = {
  list: () => Promise<Exercise[]>;
  add: (exercise: Exercise) => Promise<void>;
  remove: (exerciseId: string) => Promise<void>;
};

const KEY = 'gymtracker.customExercises';

function createLocalStore(): CustomExerciseStore {
  const read = (): Exercise[] => {
    const stored = readStorage(KEY);
    return Array.isArray(stored) ? (stored as Exercise[]) : [];
  };
  return {
    list: () => Promise.resolve(read()),
    add: async (exercise) => {
      writeStorage(KEY, [...read(), exercise]);
    },
    remove: async (exerciseId) => {
      const others = read().filter((exercise) => exercise.id !== exerciseId);
      writeStorage(KEY, others);
    },
  };
}

function createSupabaseStore(client: SupabaseConnection): CustomExerciseStore {
  return {
    async list() {
      const { data, error } = await client
        .from('custom_exercises')
        .select('id, name, muscle, equipment')
        .order('name');
      if (error) throw error;
      // The database only accepts the values these types list.
      return data.map((row) => ({
        id: row.id,
        name: row.name,
        muscle: row.muscle as Muscle,
        equipment: row.equipment as Equipment,
        custom: true,
      }));
    },
    async add({ id, name, muscle, equipment }) {
      const { error } = await client
        .from('custom_exercises')
        .insert({ id, name, muscle, equipment });
      if (error) throw error;
    },
    async remove(exerciseId) {
      const { error } = await client.from('custom_exercises').delete().eq('id', exerciseId);
      if (error) throw error;
    },
  };
}

export const customExerciseStore: CustomExerciseStore = supabase
  ? createSupabaseStore(supabase)
  : createLocalStore();

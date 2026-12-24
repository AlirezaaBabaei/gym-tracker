import { useMutation, useQueryClient } from '@tanstack/react-query';
import { customExerciseStore } from '@/features/exercises/data/customExerciseStore';
import { workoutStore } from '@/features/workouts/data/workoutStore';
import { renameExercise } from '@/features/workouts/draft';
import { useDraft } from '@/features/workouts/draftContext';

type Rename = { exerciseId: string; name: string };

/** Renames one of the user's own exercises, also in past workouts and the one in progress. */
export function useRenameExercise() {
  const queryClient = useQueryClient();
  const { update } = useDraft();
  return useMutation({
    // History first: if the second write fails, saving again repairs both.
    mutationFn: async ({ exerciseId, name }: Rename) => {
      await workoutStore.renameExercise(exerciseId, name);
      await customExerciseStore.rename(exerciseId, name);
    },
    onSuccess: async (_, { exerciseId, name }) => {
      update((draft) => renameExercise(draft, exerciseId, name));
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['custom-exercises'] }),
        queryClient.invalidateQueries({ queryKey: ['workouts'] }),
      ]);
    },
  });
}

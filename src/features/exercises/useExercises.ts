import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useUser } from '@/features/auth/authContext';
import { newId } from '@/shared/lib/newId';
import { customExerciseStore } from './data/customExerciseStore';
import type { Equipment, Exercise, NewExercise } from './exercise';

async function loadCatalog(): Promise<Exercise[]> {
  const { default: catalog } = await import('./data/catalog.json');
  return catalog as Exercise[];
}

/** The built-in catalog together with the user's own exercises, by name. */
export function useExercises() {
  const user = useUser();
  const catalog = useQuery({ queryKey: ['catalog'], queryFn: loadCatalog, staleTime: Infinity });
  const custom = useQuery({
    queryKey: ['custom-exercises', user.id],
    queryFn: () => customExerciseStore.list(),
  });

  const exercises = useMemo(
    () =>
      [...(custom.data ?? []), ...(catalog.data ?? [])].sort((a, b) =>
        a.name.localeCompare(b.name, 'en'),
      ),
    [catalog.data, custom.data],
  );

  return {
    exercises,
    isPending: catalog.isPending || custom.isPending,
    isError: catalog.isError || custom.isError,
  };
}

/** Looks up what an exercise in someone's history is done with. */
export function useEquipmentLookup(): (exerciseId: string) => Equipment {
  const { exercises } = useExercises();
  const equipmentById = useMemo(
    () => new Map(exercises.map((exercise) => [exercise.id, exercise.equipment])),
    [exercises],
  );
  return (exerciseId) => equipmentById.get(exerciseId) ?? 'other';
}

export function useAddExercise() {
  const user = useUser();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: NewExercise): Promise<Exercise> => {
      const exercise: Exercise = { ...input, id: newId(), custom: true };
      await customExerciseStore.add(exercise);
      return exercise;
    },
    onSuccess: (exercise) => {
      queryClient.setQueryData<Exercise[]>(['custom-exercises', user.id], (current = []) => [
        ...current,
        exercise,
      ]);
    },
  });
}

export function useDeleteExercise() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (exerciseId: string) => customExerciseStore.remove(exerciseId),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['custom-exercises'] }),
  });
}

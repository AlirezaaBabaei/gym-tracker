import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useUser } from '@/features/auth/authContext';
import { workoutStore } from './data/workoutStore';
import type { Workout } from './workout';

export function useWorkouts() {
  const user = useUser();
  return useQuery({ queryKey: ['workouts', user.id], queryFn: () => workoutStore.list() });
}

/** Applies a write to the cached list at once, then reloads it in the background. */
function useWorkoutMutation<Input>(
  mutationFn: (input: Input) => Promise<void>,
  apply: (workouts: Workout[], input: Input) => Workout[],
) {
  const user = useUser();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (_, input) => {
      queryClient.setQueryData<Workout[]>(
        ['workouts', user.id],
        (current) => current && apply(current, input),
      );
      void queryClient.invalidateQueries({ queryKey: ['workouts', user.id] });
    },
  });
}

export const useSaveWorkout = () =>
  useWorkoutMutation(workoutStore.save, (workouts, saved: Workout) => [
    saved,
    ...workouts.filter((workout) => workout.id !== saved.id),
  ]);

export const useDeleteWorkout = () =>
  useWorkoutMutation(workoutStore.remove, (workouts, removedId: string) =>
    workouts.filter((workout) => workout.id !== removedId),
  );

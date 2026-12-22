import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useUser } from '@/features/auth/authContext';
import { workoutStore } from './data/workoutStore';

export function useWorkouts() {
  const user = useUser();
  return useQuery({ queryKey: ['workouts', user.id], queryFn: () => workoutStore.list() });
}

function useWorkoutMutation<Input>(mutationFn: (input: Input) => Promise<void>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    // Not awaited: the write has succeeded even if the reload is slow or fails.
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['workouts'] }),
  });
}

export const useSaveWorkout = () => useWorkoutMutation(workoutStore.save);
export const useDeleteWorkout = () => useWorkoutMutation(workoutStore.remove);

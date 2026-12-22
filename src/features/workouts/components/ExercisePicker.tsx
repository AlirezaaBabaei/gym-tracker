import { ExerciseBrowser } from '@/features/exercises/components/ExerciseBrowser';
import { exerciseRowStyles } from '@/features/exercises/components/exerciseRowStyles';
import type { Exercise } from '@/features/exercises/exercise';
import { Dialog } from '@/shared/ui/Dialog';
import type { Workout } from '../workout';

const RECENT_COUNT = 8;

type ExercisePickerProps = {
  workouts: Workout[];
  onPick: (exercise: Exercise) => void;
  onClose: () => void;
};

export function ExercisePicker({ workouts, onPick, onClose }: ExercisePickerProps) {
  const usedIds = workouts.flatMap((workout) =>
    workout.exercises.map((exercise) => exercise.exerciseId),
  );
  const recentIds = [...new Set(usedIds)].slice(0, RECENT_COUNT);

  return (
    <Dialog title="Add exercise" size="sheet" onClose={onClose}>
      <div className="flex-1 overflow-y-auto px-3 pt-2 pb-8">
        <ExerciseBrowser
          recentIds={recentIds}
          renderRow={(exercise, content) => (
            <button type="button" className={exerciseRowStyles} onClick={() => onPick(exercise)}>
              {content}
            </button>
          )}
          onCreated={onPick}
        />
      </div>
    </Dialog>
  );
}

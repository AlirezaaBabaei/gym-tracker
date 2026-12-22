import Close from '@mui/icons-material/Close';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import ListItemButton from '@mui/material/ListItemButton';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { ExerciseBrowser } from '@/features/exercises/components/ExerciseBrowser';
import { exerciseRowStyles } from '@/features/exercises/components/exerciseRowStyles';
import type { Exercise } from '@/features/exercises/exercise';
import type { Workout } from '../workout';

const RECENT_COUNT = 8;

type ExercisePickerProps = {
  open: boolean;
  workouts: Workout[];
  onPick: (exercise: Exercise) => void;
  onClose: () => void;
};

export function ExercisePicker({ open, workouts, onPick, onClose }: ExercisePickerProps) {
  const isPhone = useMediaQuery(useTheme().breakpoints.down('sm'));
  const usedIds = workouts.flatMap((workout) =>
    workout.exercises.map((exercise) => exercise.exerciseId),
  );
  const recentIds = [...new Set(usedIds)].slice(0, RECENT_COUNT);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby="exercise-picker-title"
      fullScreen={isPhone}
      fullWidth
      maxWidth="sm"
      slotProps={{ paper: { sx: { height: { sm: '80dvh' } } } }}
    >
      <DialogTitle
        id="exercise-picker-title"
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 2 }}
      >
        Add exercise
        <IconButton aria-label="Close" edge="end" onClick={onClose}>
          <Close />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ px: 2 }}>
        <ExerciseBrowser
          recentIds={recentIds}
          renderRow={(exercise, content) => (
            <ListItemButton
              component="button"
              onClick={() => onPick(exercise)}
              sx={{ ...exerciseRowStyles, width: 'calc(100% + 16px)', textAlign: 'left' }}
            >
              {content}
            </ListItemButton>
          )}
          onCreated={onPick}
        />
      </DialogContent>
    </Dialog>
  );
}

import Replay from '@mui/icons-material/Replay';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogTitle from '@mui/material/DialogTitle';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import { useId, useState } from 'react';
import { useNavigate } from 'react-router';
import { useEquipmentLookup } from '@/features/exercises/useExercises';
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog';
import { useDraft } from '../draftContext';
import type { Workout } from '../workout';

type RepeatWorkoutProps = {
  workout: Workout;
  /** The main action of a page, rather than one of many in a list. */
  prominent?: boolean;
};

/** Starts a new workout from an earlier one, with its numbers or without. */
export function RepeatWorkout({ workout, prominent = false }: RepeatWorkoutProps) {
  const [open, setOpen] = useState(false);
  const { draft, repeat } = useDraft();
  const equipmentOf = useEquipmentLookup();
  const navigate = useNavigate();
  const titleId = useId();

  const close = () => setOpen(false);
  const start = (fillIn: boolean) => {
    repeat(workout, { fillIn, equipmentOf });
    void navigate('/workout');
  };

  return (
    <>
      <Button
        variant={prominent ? 'contained' : 'text'}
        startIcon={<Replay />}
        aria-label={prominent ? undefined : `Repeat ${workout.name}`}
        onClick={() => setOpen(true)}
        sx={{ flexShrink: 0 }}
      >
        {prominent ? 'Repeat this workout' : 'Repeat'}
      </Button>
      {draft ? (
        <ConfirmDialog
          open={open}
          title="You have a workout in progress"
          confirmLabel="Go to workout"
          confirmColor="primary"
          cancelLabel="Close"
          onConfirm={() => void navigate('/workout')}
          onCancel={close}
        >
          Finish or discard “{draft.name}” first. Then you can repeat this one.
        </ConfirmDialog>
      ) : (
        <Dialog open={open} onClose={close} aria-labelledby={titleId} maxWidth="xs" fullWidth>
          <DialogTitle id={titleId}>Repeat {workout.name}</DialogTitle>
          <List disablePadding sx={{ px: 3, display: 'grid', gap: 1.5 }}>
            <Choice
              title="Fill in the numbers"
              detail="Weights and reps from that day are typed in. Change what you need and tick each set."
              onClick={() => start(true)}
            />
            <Choice
              title="Leave the numbers empty"
              detail="Same exercises and sets. Your last numbers show in grey as a hint."
              onClick={() => start(false)}
            />
          </List>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={close}>Cancel</Button>
          </DialogActions>
        </Dialog>
      )}
    </>
  );
}

type ChoiceProps = { title: string; detail: string; onClick: () => void };

function Choice({ title, detail, onClick }: ChoiceProps) {
  return (
    <li>
      <ListItemButton
        component="button"
        onClick={onClick}
        sx={{
          width: '100%',
          textAlign: 'left',
          border: '1.5px solid',
          borderColor: 'divider',
          borderRadius: 1,
          '&:hover, &.Mui-focusVisible': { borderColor: 'primary.main' },
        }}
      >
        <ListItemText
          primary={title}
          secondary={detail}
          slotProps={{ primary: { sx: { fontWeight: 700 } } }}
        />
      </ListItemButton>
    </li>
  );
}

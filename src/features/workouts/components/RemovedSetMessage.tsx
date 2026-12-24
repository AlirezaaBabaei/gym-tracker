import Button from '@mui/material/Button';
import Snackbar from '@mui/material/Snackbar';
import type { WeightUnit } from '@/shared/lib/units';
import type { DraftSet } from '../draft';

export type RemovedSet = { exerciseId: string; set: DraftSet; index: number };

/** " (60 kg × 8)", or nothing for a set that was still empty. */
function describeValues({ weight, reps }: DraftSet, unit: WeightUnit): string {
  const parts = [weight && `${weight} ${unit}`, reps && (weight ? reps : `${reps} reps`)];
  const values = parts.filter(Boolean).join(' × ');
  return values && ` (${values})`;
}

type RemovedSetMessageProps = {
  removed: RemovedSet | null;
  unit: WeightUnit;
  onUndo: (removed: RemovedSet) => void;
  onClose: () => void;
};

/** Says which set was just removed, and offers to put it back. */
export function RemovedSetMessage({ removed, unit, onUndo, onClose }: RemovedSetMessageProps) {
  if (!removed) return null;
  return (
    <Snackbar
      key={removed.set.id}
      open
      autoHideDuration={4000}
      onClose={(_, reason) => {
        // Tapping elsewhere keeps it, so there is time to notice a mistake.
        if (reason !== 'clickaway') onClose();
      }}
      message={`Set ${removed.index + 1} removed${describeValues(removed.set, unit)}`}
      action={
        <Button color="inherit" onClick={() => onUndo(removed)}>
          Undo
        </Button>
      }
      // Clear of the buttons along the bottom.
      sx={{ bottom: { xs: 92, sm: 92 } }}
    />
  );
}

import ArrowUpward from '@mui/icons-material/ArrowUpward';
import EmojiEvents from '@mui/icons-material/EmojiEvents';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { Link as RouterLink } from 'react-router';
import { EquipmentPicture } from '@/features/exercises/components/EquipmentPicture';
import { isWeightOptional } from '@/features/exercises/exercise';
import { fromKg, toKg, type WeightUnit } from '@/shared/lib/units';
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog';
import {
  addSet,
  completeSet,
  editSet,
  moveExerciseUp,
  removeExercise,
  removeSet,
  reopenSet,
  type Draft,
  type DraftExercise,
  type SetValues,
} from '../draft';
import { parseWeight } from '../setInput';
import { formatSet, type WorkoutSet } from '../workout';
import { PlateDiagram } from './PlateDiagram';
import { SetRow, setGridStyles } from './SetRow';

type ExerciseLogProps = {
  exercise: DraftExercise;
  unit: WeightUnit;
  lastSets: WorkoutSet[];
  /** The heaviest this exercise has been lifted before, or null if never. */
  previousBestKg: number | null;
  isFirst: boolean;
  update: (change: (draft: Draft) => Draft) => void;
};

/** The heaviest ticked set, if it beats everything before this workout. */
function findRecord(exercise: DraftExercise, previousBestKg: number | null, unit: WeightUnit) {
  if (previousBestKg === null) return null;
  let record: { setId: string; gain: number } | null = null;
  for (const set of exercise.sets) {
    const weightKg = set.done ? toKg(parseWeight(set.weight) ?? 0, unit) : 0;
    const gain = fromKg(weightKg - previousBestKg, unit);
    if (gain > (record?.gain ?? 0)) record = { setId: set.id, gain };
  }
  return record;
}

/** Last time's numbers for this set or, failing that, the set just before it. */
function suggestValues(
  exercise: DraftExercise,
  index: number,
  lastSets: WorkoutSet[],
  unit: WeightUnit,
): SetValues {
  const last = lastSets[index];
  if (last) return { weight: String(fromKg(last.weightKg, unit)), reps: String(last.reps) };
  const previous = exercise.sets[index - 1];
  return { weight: previous?.weight ?? '', reps: previous?.reps ?? '' };
}

export function ExerciseLog({
  exercise,
  unit,
  lastSets,
  previousBestKg,
  isFirst,
  update,
}: ExerciseLogProps) {
  const [askingToRemove, setAskingToRemove] = useState(false);
  const suggestions = exercise.sets.map((_, index) =>
    suggestValues(exercise, index, lastSets, unit),
  );
  const nextIndex = exercise.sets.findIndex((set) => !set.done);
  const nextWeight = parseWeight(
    exercise.sets[nextIndex]?.weight || (suggestions[nextIndex]?.weight ?? ''),
  );
  const record = findRecord(exercise, previousBestKg, unit);

  return (
    <section aria-label={exercise.exerciseName}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1.5 }}>
        <EquipmentPicture equipment={exercise.equipment} size={72} />
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h2">
            <Link
              component={RouterLink}
              to={`/exercises/${exercise.exerciseId}`}
              color="inherit"
              underline="hover"
            >
              {exercise.exerciseName}
            </Link>
          </Typography>
          {exercise.equipment === 'barbell' && nextWeight !== null && (
            <PlateDiagram weight={nextWeight} unit={unit} />
          )}
        </Box>
      </Box>

      <Box aria-hidden="true" sx={{ ...setGridStyles, color: 'text.secondary', fontSize: 14 }}>
        <span />
        <span>Set</span>
        <span>Last time</span>
        <Box sx={{ textAlign: 'center' }}>{unit}</Box>
        <Box sx={{ textAlign: 'center' }}>Reps</Box>
        <span>Done</span>
      </Box>
      <Box
        component="ol"
        sx={{ listStyle: 'none', p: 0, m: 0, mt: 0.5, display: 'grid', gap: 0.5 }}
      >
        {exercise.sets.map((set, index) => {
          const last = lastSets[index];
          return (
            <SetRow
              key={set.id}
              number={index + 1}
              set={set}
              last={last ? formatSet(last, unit) : null}
              suggestion={suggestions[index] ?? { weight: '', reps: '' }}
              unit={unit}
              isRecord={record?.setId === set.id}
              weightOptional={isWeightOptional(exercise.equipment)}
              onEdit={(values) => update((draft) => editSet(draft, exercise.id, set.id, values))}
              onComplete={(values) =>
                update((draft) => completeSet(draft, exercise.id, set.id, values))
              }
              onReopen={() => update((draft) => reopenSet(draft, exercise.id, set.id))}
              onRemove={
                exercise.sets.length > 1
                  ? () => update((draft) => removeSet(draft, exercise.id, set.id))
                  : undefined
              }
            />
          );
        })}
      </Box>

      {record && (
        <Typography
          sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1, pl: 1, fontWeight: 700 }}
        >
          <EmojiEvents color="secondary" />
          New best, up {record.gain} {unit}
        </Typography>
      )}

      <Box sx={{ mt: 1, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 0.5 }}>
        <Button variant="outlined" onClick={() => update((draft) => addSet(draft, exercise.id))}>
          Add set
        </Button>
        <Box sx={{ ml: 'auto', display: 'flex' }}>
          {!isFirst && (
            <IconButton
              aria-label={`Move ${exercise.exerciseName} up`}
              onClick={() => update((draft) => moveExerciseUp(draft, exercise.id))}
            >
              <ArrowUpward />
            </IconButton>
          )}
          <Button color="error" onClick={() => setAskingToRemove(true)}>
            Remove exercise
          </Button>
        </Box>
      </Box>
      <ConfirmDialog
        open={askingToRemove}
        title={`Remove ${exercise.exerciseName}?`}
        confirmLabel="Yes, remove"
        cancelLabel="No, keep it"
        onConfirm={() => update((draft) => removeExercise(draft, exercise.id))}
        onCancel={() => setAskingToRemove(false)}
      >
        The exercise and all its sets leave this workout.
      </ConfirmDialog>
    </section>
  );
}

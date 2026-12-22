import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import { useState } from 'react';
import { ErrorMessage } from '@/shared/ui/Message';
import { SelectField } from '@/shared/ui/SelectField';
import { EQUIPMENT, MUSCLES, type Equipment, type Exercise, type NewExercise } from '../exercise';
import { useAddExercise } from '../useExercises';
import { EquipmentPicture } from './EquipmentPicture';

type NewExerciseFormProps = {
  initialName: string;
  initialEquipment: Equipment;
  onCreated: (exercise: Exercise) => void;
  onCancel: () => void;
};

export function NewExerciseForm({
  initialName,
  initialEquipment,
  onCreated,
  onCancel,
}: NewExerciseFormProps) {
  const addExercise = useAddExercise();
  const [exercise, setExercise] = useState<NewExercise>({
    name: initialName,
    muscle: 'chest',
    equipment: initialEquipment,
  });

  return (
    <Box
      component="form"
      sx={{ display: 'grid', gap: 2.5, maxWidth: 440, pt: 1 }}
      onSubmit={(event) => {
        event.preventDefault();
        const name = exercise.name.trim();
        if (name) addExercise.mutate({ ...exercise, name }, { onSuccess: onCreated });
      }}
    >
      <EquipmentPicture equipment={exercise.equipment} size={120} />
      <TextField
        label="Name"
        required
        autoComplete="off"
        value={exercise.name}
        onChange={(event) => setExercise({ ...exercise, name: event.target.value })}
        slotProps={{ htmlInput: { maxLength: 80 } }}
      />
      <SelectField
        label="Main muscle"
        options={MUSCLES}
        value={exercise.muscle}
        onChange={(muscle) => setExercise({ ...exercise, muscle })}
      />
      <SelectField
        label="Equipment"
        options={EQUIPMENT}
        value={exercise.equipment}
        onChange={(equipment) => setExercise({ ...exercise, equipment })}
      />
      {addExercise.isError && (
        <ErrorMessage>The exercise wasn’t saved. Check your connection and try again.</ErrorMessage>
      )}
      <Box sx={{ display: 'flex', gap: 1 }}>
        <Button type="submit" variant="contained" disabled={addExercise.isPending}>
          Save exercise
        </Button>
        <Button onClick={onCancel}>Cancel</Button>
      </Box>
    </Box>
  );
}

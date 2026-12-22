import { useState } from 'react';
import { Button } from '@/shared/ui/Button';
import { SelectField, TextField } from '@/shared/ui/Field';
import { ErrorMessage } from '@/shared/ui/Message';
import { EQUIPMENT, MUSCLES, type Exercise, type NewExercise } from '../exercise';
import { useAddExercise } from '../useExercises';

type NewExerciseFormProps = {
  initialName: string;
  onCreated: (exercise: Exercise) => void;
  onCancel: () => void;
};

export function NewExerciseForm({ initialName, onCreated, onCancel }: NewExerciseFormProps) {
  const addExercise = useAddExercise();
  const [exercise, setExercise] = useState<NewExercise>({
    name: initialName,
    muscle: 'chest',
    equipment: 'barbell',
  });

  return (
    <form
      className="grid max-w-72 gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const name = exercise.name.trim();
        if (name) addExercise.mutate({ ...exercise, name }, { onSuccess: onCreated });
      }}
    >
      <TextField
        label="Name"
        required
        maxLength={80}
        autoComplete="off"
        value={exercise.name}
        onChange={(event) => setExercise({ ...exercise, name: event.target.value })}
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
      <div className="flex gap-2">
        <Button type="submit" variant="primary" disabled={addExercise.isPending}>
          Save exercise
        </Button>
        <Button onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}

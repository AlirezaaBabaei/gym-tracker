import { describe, expect, it } from 'vitest';
import type { Exercise } from '@/features/exercises/exercise';
import * as draftActions from './draft';
import type { Draft } from './draft';

const squat: Exercise = { id: 'squat', name: 'Squat', muscle: 'quads', equipment: 'barbell' };
const row: Exercise = { id: 'row', name: 'Row', muscle: 'back', equipment: 'cable' };

function ids(draft: Draft, exerciseIndex: number, setIndex: number): [string, string] {
  const exercise = draft.exercises[exerciseIndex];
  const set = exercise?.sets[setIndex];
  if (!exercise || !set) throw new Error('No such set');
  return [exercise.id, set.id];
}

describe('workout draft', () => {
  it('names the workout after the time of day', () => {
    expect(draftActions.createDraft('kg', new Date(2026, 0, 1, 18)).name).toBe('Evening workout');
  });

  it('starts an exercise with as many sets as last time, or three', () => {
    let draft = draftActions.addExercise(draftActions.createDraft('kg'), squat);
    draft = draftActions.addExercise(draft, row, 5);
    expect(draft.exercises.map((exercise) => exercise.sets.length)).toEqual([3, 5]);
  });

  it('moves an exercise up, and leaves the first one where it is', () => {
    let draft = draftActions.addExercise(draftActions.createDraft('kg'), squat);
    draft = draftActions.addExercise(draft, row);
    const [rowId] = ids(draft, 1, 0);
    draft = draftActions.moveExerciseUp(draft, rowId);
    draft = draftActions.moveExerciseUp(draft, rowId);
    expect(draft.exercises.map((exercise) => exercise.exerciseId)).toEqual(['row', 'squat']);
  });

  it('unticks a set when its numbers change', () => {
    let draft = draftActions.addExercise(draftActions.createDraft('kg'), squat);
    draft = draftActions.completeSet(draft, ...ids(draft, 0, 0), { weight: '100', reps: '5' });
    expect(draftActions.countDraftSets(draft)).toEqual({ done: 1, typedButNotDone: 0 });
    draft = draftActions.editSet(draft, ...ids(draft, 0, 0), { reps: '' });
    expect(draftActions.countDraftSets(draft)).toEqual({ done: 0, typedButNotDone: 1 });
  });

  it('saves only ticked sets, in kilograms', () => {
    let draft = draftActions.addExercise(draftActions.createDraft('lb'), squat);
    draft = draftActions.addExercise(draft, row);
    draft = draftActions.completeSet(draft, ...ids(draft, 0, 0), { weight: '135', reps: '5' });
    draft = draftActions.editSet(draft, ...ids(draft, 0, 1), { weight: '145', reps: '5' });

    const workout = draftActions.toWorkout(draft);
    expect(workout.exercises).toHaveLength(1);
    expect(workout.exercises[0]?.sets).toMatchObject([{ weightKg: 61.235, reps: 5 }]);
  });
});

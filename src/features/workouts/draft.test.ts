import { describe, expect, it } from 'vitest';
import type { Exercise } from '@/features/exercises/exercise';
import * as draftActions from './draft';
import type { Draft } from './draft';
import type { Workout } from './workout';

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

  it('moves an exercise up and down, and no further than either end', () => {
    let draft = draftActions.addExercise(draftActions.createDraft('kg'), squat);
    draft = draftActions.addExercise(draft, row);
    const [rowId] = ids(draft, 1, 0);
    const order = () => draft.exercises.map((exercise) => exercise.exerciseId);
    draft = draftActions.moveExercise(draft, rowId, -1);
    draft = draftActions.moveExercise(draft, rowId, -1);
    expect(order()).toEqual(['row', 'squat']);
    draft = draftActions.moveExercise(draft, rowId, 1);
    draft = draftActions.moveExercise(draft, rowId, 1);
    expect(order()).toEqual(['squat', 'row']);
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

  it('logs the workout on another day, with the same time and duration', () => {
    const started = new Date(2026, 11, 22, 23, 30);
    const draft = { ...draftActions.createDraft('kg', started), day: '2026-12-20' };
    const workout = draftActions.toWorkout(draft, new Date(2026, 11, 23, 0, 15));
    expect(new Date(workout.startedAt)).toEqual(new Date(2026, 11, 20, 23, 30));
    expect(new Date(workout.finishedAt)).toEqual(new Date(2026, 11, 21, 0, 15));
  });
});

describe('repeating a workout', () => {
  const earlier: Workout = {
    id: 'earlier',
    name: 'Leg day',
    startedAt: '2026-12-14T18:00:00Z',
    finishedAt: '2026-12-14T19:00:00Z',
    exercises: [
      {
        id: 'earlier-squat',
        exerciseId: 'squat',
        exerciseName: 'Squat',
        sets: [
          { id: 'earlier-1', weightKg: 61.235, reps: 5 },
          { id: 'earlier-2', weightKg: 0, reps: 12 },
        ],
      },
    ],
  };
  const repeat = (fillIn: boolean) =>
    draftActions.repeatWorkout(earlier, 'lb', { fillIn, equipmentOf: () => 'barbell' });

  it('fills in the numbers in the current unit, with nothing ticked', () => {
    const draft = repeat(true);
    expect(draft).toMatchObject({ name: 'Leg day', exercises: [{ equipment: 'barbell' }] });
    expect(draft.exercises[0]?.sets).toMatchObject([
      { weight: '135', reps: '5', done: false },
      { weight: '0', reps: '12', done: false },
    ]);
  });

  it('can keep the sets empty', () => {
    expect(repeat(false).exercises[0]?.sets).toMatchObject([
      { weight: '', reps: '', done: false },
      { weight: '', reps: '', done: false },
    ]);
  });

  it('never reuses an id, so the earlier workout is not overwritten', () => {
    const draft = repeat(true);
    const [exercise] = draft.exercises;
    const ids = [draft.id, exercise?.id, ...(exercise?.sets ?? []).map((set) => set.id)];
    for (const id of ids) expect(id).not.toMatch(/^earlier/);
  });
});

import { describe, expect, it } from 'vitest';
import type { Workout } from '@/features/workouts/workout';
import { measureSession, newRecordSetIds, recordsOf, sessionsOf } from './records';

function workout(day: number, exerciseId: string, sets: [weightKg: number, reps: number][]) {
  const date = `2026-12-${String(day).padStart(2, '0')}T18:00:00Z`;
  return {
    id: `w${day}`,
    name: 'Workout',
    startedAt: date,
    finishedAt: date,
    exercises: [
      {
        id: `w${day}-e`,
        exerciseId,
        exerciseName: exerciseId,
        sets: sets.map(([weightKg, reps], index) => ({ id: `w${day}-${index}`, weightKg, reps })),
      },
    ],
  } satisfies Workout;
}

describe('recordsOf', () => {
  const sessions = sessionsOf(
    [
      workout(8, 'squat', [
        [100, 5],
        [110, 1],
      ]),
      workout(1, 'squat', [
        [110, 1],
        [60, 20],
      ]),
    ],
    'squat',
  );

  it('finds each kind of record, keeping the older one on a tie', () => {
    const records = recordsOf(sessions);
    expect(records.heaviest?.set.id).toBe('w1-0');
    expect(records.strongest?.set.id).toBe('w8-0');
    expect(records.mostReps?.set.id).toBe('w1-1');
  });

  it('prefers the heavier set when reps are equal', () => {
    const history = [workout(1, 'squat', [[60, 8]]), workout(3, 'squat', [[80, 8]])];
    expect(recordsOf(sessionsOf(history, 'squat')).mostReps?.set.weightKg).toBe(80);
  });

  it('has no weight records for a bodyweight move', () => {
    const records = recordsOf(sessionsOf([workout(1, 'pullups', [[0, 8]])], 'pullups'));
    expect(records.heaviest).toBeNull();
    expect(records.strongest).toBeNull();
    expect(records.mostReps?.set.reps).toBe(8);
  });
});

describe('newRecordSetIds', () => {
  const first = workout(1, 'squat', [[100, 5]]);

  it('treats the first time as a baseline', () => {
    expect(newRecordSetIds(first, [first])).toEqual(new Set());
  });

  it('marks the sets that beat earlier workouts, and only those', () => {
    const second = workout(3, 'squat', [
      [100, 5],
      [105, 3],
      [100, 6],
    ]);
    expect(newRecordSetIds(second, [second, first])).toEqual(new Set(['w3-1', 'w3-2']));
  });

  it('is not changed by later workouts', () => {
    const second = workout(3, 'squat', [[105, 5]]);
    const third = workout(5, 'squat', [[200, 5]]);
    expect(newRecordSetIds(second, [third, second, first])).toEqual(new Set(['w3-0']));
  });

  it('counts reps for bodyweight moves only', () => {
    const before = workout(1, 'pullups', [[0, 8]]);
    const after = workout(3, 'pullups', [[0, 9]]);
    expect(newRecordSetIds(after, [before, after])).toEqual(new Set(['w3-0']));

    const lighter = workout(3, 'squat', [[40, 20]]);
    expect(newRecordSetIds(lighter, [first, lighter])).toEqual(new Set());
  });
});

describe('measureSession', () => {
  it('measures one session several ways', () => {
    const [session] = sessionsOf(
      [
        workout(1, 'squat', [
          [100, 6],
          [100, 5],
        ]),
      ],
      'squat',
    );
    if (!session) throw new Error('Expected a session');
    expect(measureSession(session, 'one-rep-max')).toBeCloseTo(120);
    expect(measureSession(session, 'heaviest')).toBe(100);
    expect(measureSession(session, 'volume')).toBe(1100);
    expect(measureSession(session, 'reps')).toBe(6);
  });
});

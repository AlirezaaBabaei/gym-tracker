// @vitest-environment node
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { EQUIPMENT, MUSCLES } from '@/features/exercises/exercise';
import type { WorkoutPayload } from '@/shared/db/schema';

const ALI = '00000000-0000-4000-8000-00000000000a';
const SAM = '00000000-0000-4000-8000-00000000000b';
const WORKOUT_ID = '00000000-0000-4000-8000-000000000001';

/** The parts of a Supabase project the migration builds on. */
const SUPABASE_STUB = `
  create role anon;
  create role authenticated;
  create schema auth;
  create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable
    as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth, public to anon, authenticated;
  insert into auth.users values ('${ALI}'), ('${SAM}');
`;

let db: PGlite;

beforeAll(async () => {
  db = new PGlite();
  await db.exec(SUPABASE_STUB);
  await db.exec(await readFile('supabase/migrations/20261222000000_initial_schema.sql', 'utf8'));
});

beforeEach(async () => {
  await db.exec('reset role; truncate public.workouts, public.custom_exercises cascade;');
});

async function actAs(userId: string | null) {
  await db.exec(`
    reset role;
    select set_config('request.jwt.claim.sub', '${userId ?? ''}', false);
    set role ${userId ? 'authenticated' : 'anon'};
  `);
}

function payload(reps: number[]): WorkoutPayload {
  return {
    id: WORKOUT_ID,
    name: 'Push day',
    started_at: '2026-12-21T18:00:00Z',
    finished_at: '2026-12-21T19:00:00Z',
    exercises: [
      {
        id: '00000000-0000-4000-8000-000000000002',
        exercise_id: 'barbell-squat',
        exercise_name: 'Barbell Squat',
        sets: reps.map((count, index) => ({
          id: `00000000-0000-4000-8000-0000000001${String(index).padStart(2, '0')}`,
          weight_kg: 61.235,
          reps: count,
        })),
      },
    ],
  };
}

const save = (workout: WorkoutPayload) =>
  db.query('select public.save_workout($1)', [JSON.stringify(workout)]);

async function savedReps() {
  const { rows } = await db.query<{ reps: number }>('select reps from sets order by position');
  return rows.map((row) => row.reps);
}

describe('save_workout', () => {
  it('stores the workout with its sets in order', async () => {
    await actAs(ALI);
    await save(payload([8, 7, 6]));
    expect(await savedReps()).toEqual([8, 7, 6]);
  });

  it('replaces the workout when it is saved again', async () => {
    await actAs(ALI);
    await save(payload([8, 7, 6]));
    await save(payload([8, 7]));
    expect(await savedReps()).toEqual([8, 7]);
  });

  it('stores nothing when one set is invalid', async () => {
    await actAs(ALI);
    await expect(save(payload([8, 0]))).rejects.toThrow(/reps/);
    const { rows } = await db.query('select id from workouts');
    expect(rows).toEqual([]);
  });

  it('removes the sets together with the workout', async () => {
    await actAs(ALI);
    await save(payload([8]));
    await db.query('delete from workouts');
    expect(await savedReps()).toEqual([]);
  });
});

describe('row level security', () => {
  it('hides one user’s workouts from another', async () => {
    await actAs(ALI);
    await save(payload([8]));
    await actAs(SAM);
    for (const table of ['workouts', 'workout_exercises', 'sets']) {
      const { rows } = await db.query(`select id from ${table}`);
      expect(rows).toEqual([]);
    }
  });

  it('stops one user from overwriting or deleting another’s workout', async () => {
    await actAs(ALI);
    await save(payload([8]));
    await actAs(SAM);
    await expect(save(payload([1]))).rejects.toThrow(/row-level security/);
    await db.query('delete from workouts');
    await actAs(ALI);
    expect(await savedReps()).toEqual([8]);
  });

  it('stops one user from adding sets to another’s workout', async () => {
    await actAs(ALI);
    await save(payload([8]));
    await actAs(SAM);
    await expect(
      db.query(`insert into sets values
        (gen_random_uuid(), '00000000-0000-4000-8000-000000000002', 9, 10, 10)`),
    ).rejects.toThrow(/row-level security/);
  });

  it('renames an exercise only in the user’s own history', async () => {
    await actAs(ALI);
    await save(payload([8]));
    const names = async () =>
      (await db.query('select exercise_name as name from workout_exercises')).rows;
    const rename = (name: string) =>
      db.query(
        `update workout_exercises set exercise_name = $1 where exercise_id = 'barbell-squat'`,
        [name],
      );
    await actAs(SAM);
    await rename('Not mine');
    await actAs(ALI);
    expect(await names()).toEqual([{ name: 'Barbell Squat' }]);
    await rename('Squat');
    expect(await names()).toEqual([{ name: 'Squat' }]);
  });

  it('gives signed-out visitors nothing', async () => {
    await actAs(null);
    await expect(db.query('select id from workouts')).rejects.toThrow(/permission denied/);
    await expect(save(payload([8]))).rejects.toThrow(/permission denied/);
  });
});

describe('custom_exercises', () => {
  it('accepts every muscle and piece of equipment the app offers', async () => {
    await actAs(ALI);
    const insert = (muscle: string, equipment: string) =>
      db.query(
        `insert into custom_exercises (id, name, muscle, equipment)
         values (gen_random_uuid(), 'Test', $1, $2)`,
        [muscle, equipment],
      );
    for (const { value } of MUSCLES) await insert(value, 'other');
    for (const { value } of EQUIPMENT) await insert('abs', value);
    await expect(insert('elbows', 'other')).rejects.toThrow(/check constraint/);
  });
});

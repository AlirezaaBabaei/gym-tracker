-- Gym Tracker: custom exercises, and workouts made of exercises made of sets.
-- Row level security limits every table to the signed-in user's own rows.

create table public.custom_exercises (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  muscle text not null check (
    muscle in (
      'chest', 'back', 'shoulders', 'biceps', 'triceps', 'forearms', 'quads',
      'hamstrings', 'glutes', 'adductors', 'calves', 'abs', 'neck'
    )
  ),
  equipment text not null check (
    equipment in (
      'barbell', 'dumbbell', 'machine', 'smith', 'cable', 'bodyweight',
      'ez-bar', 'kettlebell', 'bands', 'other'
    )
  ),
  created_at timestamptz not null default now()
);

create table public.workouts (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  started_at timestamptz not null,
  finished_at timestamptz not null
);

create table public.workout_exercises (
  id uuid primary key,
  workout_id uuid not null references public.workouts (id) on delete cascade,
  position smallint not null,
  -- Either an id from the app's built-in catalog or a custom_exercises id. It is
  -- not a foreign key, so history survives when a custom exercise is deleted.
  exercise_id text not null,
  exercise_name text not null
);

create table public.sets (
  id uuid primary key,
  workout_exercise_id uuid not null references public.workout_exercises (id) on delete cascade,
  position smallint not null,
  weight_kg numeric(7, 3) not null check (weight_kg >= 0),
  reps smallint not null check (reps between 1 and 999)
);

create index custom_exercises_user_id_idx on public.custom_exercises (user_id);
create index workouts_user_id_started_at_idx on public.workouts (user_id, started_at desc);
create index workout_exercises_workout_id_idx on public.workout_exercises (workout_id);
create index sets_workout_exercise_id_idx on public.sets (workout_exercise_id);

-- Row level security -------------------------------------------------------

alter table public.custom_exercises enable row level security;
alter table public.workouts enable row level security;
alter table public.workout_exercises enable row level security;
alter table public.sets enable row level security;

create policy "Own custom exercises" on public.custom_exercises
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Own workouts" on public.workouts
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Exercises in own workouts" on public.workout_exercises
  for all to authenticated
  using (
    exists (
      select 1 from public.workouts w
      where w.id = workout_id and w.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.workouts w
      where w.id = workout_id and w.user_id = (select auth.uid())
    )
  );

create policy "Sets in own workouts" on public.sets
  for all to authenticated
  using (
    exists (
      select 1
      from public.workout_exercises e
      join public.workouts w on w.id = e.workout_id
      where e.id = workout_exercise_id and w.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from public.workout_exercises e
      join public.workouts w on w.id = e.workout_id
      where e.id = workout_exercise_id and w.user_id = (select auth.uid())
    )
  );

-- Supabase no longer grants API access to new tables by itself.
revoke all on public.custom_exercises, public.workouts, public.workout_exercises, public.sets
  from anon;
grant select, insert, update, delete
  on public.custom_exercises, public.workouts, public.workout_exercises, public.sets
  to authenticated;

-- Saving -------------------------------------------------------------------

-- Saves a whole workout in one transaction: all of it is stored, or none.
-- Saving the same id again replaces it, so the app can safely retry.
-- Runs with the caller's rights, so the policies above still apply.
create function public.save_workout(workout jsonb)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  saved_id uuid := (workout ->> 'id')::uuid;
begin
  insert into public.workouts (id, name, started_at, finished_at)
  values (
    saved_id,
    workout ->> 'name',
    (workout ->> 'started_at')::timestamptz,
    (workout ->> 'finished_at')::timestamptz
  )
  on conflict (id) do update set
    name = excluded.name,
    started_at = excluded.started_at,
    finished_at = excluded.finished_at;

  delete from public.workout_exercises where workout_id = saved_id;

  insert into public.workout_exercises (id, workout_id, position, exercise_id, exercise_name)
  select
    (exercise ->> 'id')::uuid,
    saved_id,
    exercise_position,
    exercise ->> 'exercise_id',
    exercise ->> 'exercise_name'
  from jsonb_array_elements(workout -> 'exercises')
    with ordinality as exercises (exercise, exercise_position);

  insert into public.sets (id, workout_exercise_id, position, weight_kg, reps)
  select
    (logged_set ->> 'id')::uuid,
    (exercise ->> 'id')::uuid,
    set_position,
    (logged_set ->> 'weight_kg')::numeric,
    (logged_set ->> 'reps')::smallint
  from jsonb_array_elements(workout -> 'exercises') as exercises (exercise)
  cross join lateral jsonb_array_elements(exercise -> 'sets')
    with ordinality as logged_sets (logged_set, set_position);
end;
$$;

revoke execute on function public.save_workout (jsonb) from public, anon;
grant execute on function public.save_workout (jsonb) to authenticated;

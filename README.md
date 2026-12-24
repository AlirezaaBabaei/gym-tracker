# Gym Tracker

A web app for logging sets, reps and weight at the gym. It is built for a phone first and works on a desktop too.

- Log workouts with last time’s numbers next to every set
- Repeat an earlier workout, with its numbers filled in or left empty
- Log a workout for an earlier day, or change its date later
- See which plates to load for barbell lifts
- Search 741 exercises by name, muscle and equipment, or add your own and rename them later
- Look back through your history, records and progress charts
- Sign in to see the same data on every device

## Run it

You need Node 22.13 or newer.

```sh
npm install
npm run dev
```

Open the address it prints. Without a Supabase project there is no sign-in, and workouts are saved in that browser only.

## Connect Supabase

Supabase provides the database and sign-in.

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste all of [`supabase/migrations/20261222000000_initial_schema.sql`](supabase/migrations/20261222000000_initial_schema.sql) and run it once.
3. Copy `.env.example` to `.env.local`. Fill in the project URL and the **publishable** key. Never use the secret key here.
4. Under **Authentication > URL Configuration**, set the site URL to where the app runs (`http://localhost:5173` while developing) and add `http://localhost:5173/new-password` as a redirect URL.
5. Restart `npm run dev`. The app now opens on the sign-in page.

Workouts logged before this stay in the browser. They are not moved to your account.

## Put it online

These steps use [Vercel](https://vercel.com), whose free plan covers personal, non-commercial use.

1. Set up Supabase as above, and merge the code into `main`.
2. In Vercel, choose **Add New > Project** and import this repository. It recognises Vite by itself.
3. Before deploying, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` under **Environment Variables**, with the same values as in `.env.local`.
4. Deploy, and copy the site’s address.
5. In Supabase, under **Authentication > URL Configuration**, make that address the site URL and add `<address>/new-password` as a redirect URL.

Supabase’s built-in email only reaches members of your Supabase organization, two messages an hour. Before other people sign up, [connect an email service](https://supabase.com/docs/guides/auth/auth-smtp).

Any other static host works too: `npm run build` writes the site to `dist`, and the host must serve `index.html` for unknown paths.

## Code layout

```
src/
  app/         Routes, page layout and the theme
  features/    One folder per part of the app
    auth/        Sign-in, sign-up, password reset
    exercises/   Catalog, search, custom exercises
    workouts/    Logging a workout, and storing finished ones
    history/     Past workouts
    progress/    Records and charts
    home/        Start screen
    settings/    Weight unit and account
  shared/      UI parts, helpers and the database client; knows nothing of features
supabase/      Database schema and its tests
scripts/       Rebuilds the exercise catalog
```

A few decisions worth knowing:

- **The workout in progress lives on the device.** It is sent to the database once, when finished, so a poor signal in the gym can’t lose a set.
- **Weights are stored in kilograms** and converted for display.
- **Records are worked out from history**, not stored, so deleting a workout corrects them.
- **The interface is built with [MUI](https://mui.com/material-ui/).** Colours, type and shape are set once in `src/app/theme.ts`. The equipment pictures are SVG files in `src/features/exercises/pictures`.
- **Each user can only reach their own rows.** The database enforces this with row level security.

## Checks

| Command                   | What it does                         |
| ------------------------- | ------------------------------------ |
| `npm test`                | Unit, screen and database tests      |
| `npm run lint`            | ESLint with strict TypeScript rules  |
| `npm run typecheck`       | TypeScript                           |
| `npm run format`          | Prettier                             |
| `npm run exercises:build` | Rebuilds the catalog from its source |

The exercise list comes from [free-exercise-db](https://github.com/yuhonas/free-exercise-db), which is in the public domain.

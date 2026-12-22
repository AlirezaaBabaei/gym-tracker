/**
 * Rebuilds src/features/exercises/data/catalog.json from free-exercise-db,
 * a public domain list: https://github.com/yuhonas/free-exercise-db
 *
 * Usage: npm run exercises:build
 */
import { writeFile } from 'node:fs/promises';

const SOURCE =
  'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json';
const TARGET = new URL('../src/features/exercises/data/catalog.json', import.meta.url);

// Stretches and cardio are measured in time, not in sets and reps.
const EXCLUDED_CATEGORIES = new Set(['stretching', 'cardio']);

const MUSCLES = {
  abdominals: 'abs',
  abductors: 'glutes',
  adductors: 'adductors',
  biceps: 'biceps',
  calves: 'calves',
  chest: 'chest',
  forearms: 'forearms',
  glutes: 'glutes',
  hamstrings: 'hamstrings',
  lats: 'back',
  'lower back': 'back',
  'middle back': 'back',
  neck: 'neck',
  quadriceps: 'quads',
  shoulders: 'shoulders',
  traps: 'back',
  triceps: 'triceps',
};

const EQUIPMENT = {
  bands: 'bands',
  barbell: 'barbell',
  'body only': 'bodyweight',
  cable: 'cable',
  dumbbell: 'dumbbell',
  'e-z curl bar': 'ez-bar',
  kettlebells: 'kettlebell',
  machine: 'machine',
};

/** The source files Smith machine moves under "machine" or "barbell". */
function equipmentOf(exercise) {
  if (/\bsmith\b/i.test(exercise.name)) return 'smith';
  return EQUIPMENT[exercise.equipment] ?? 'other';
}

function muscleOf(exercise) {
  const muscle = MUSCLES[exercise.primaryMuscles[0]];
  if (!muscle) throw new Error(`No muscle group for "${exercise.name}"`);
  return muscle;
}

const response = await fetch(SOURCE);
if (!response.ok) throw new Error(`Download failed: ${response.status}`);

const catalog = (await response.json())
  .filter((exercise) => !EXCLUDED_CATEGORIES.has(exercise.category))
  .map((exercise) => ({
    id: exercise.id.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    name: exercise.name.trim(),
    muscle: muscleOf(exercise),
    equipment: equipmentOf(exercise),
  }))
  .sort((a, b) => a.name.localeCompare(b.name, 'en'));

if (new Set(catalog.map((exercise) => exercise.id)).size !== catalog.length) {
  throw new Error('Exercise ids are not unique');
}

const lines = catalog.map((exercise) => `  ${JSON.stringify(exercise)}`);
await writeFile(TARGET, `[\n${lines.join(',\n')}\n]\n`);
console.log(`Wrote ${catalog.length} exercises`);

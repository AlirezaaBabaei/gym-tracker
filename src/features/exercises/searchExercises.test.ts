import { describe, expect, it } from 'vitest';
import catalog from './data/catalog.json';
import { EQUIPMENT, MUSCLES, type Exercise } from './exercise';
import { NO_FILTER, searchExercises } from './searchExercises';

const exercises = catalog as Exercise[];
const names = (filter: Partial<typeof NO_FILTER>) =>
  searchExercises(exercises, { ...NO_FILTER, ...filter }).map((exercise) => exercise.name);

describe('searchExercises', () => {
  it('matches words however the name is hyphenated', () => {
    expect(names({ query: 'pull up' })).toContain('Pullups');
    expect(names({ query: 'pull up' })).toContain('Band Assisted Pull-Up');
  });

  it('matches words in any order', () => {
    expect(names({ query: 'squat barbell' })).toContain('Barbell Squat');
  });

  it('puts the plain version of a move first', () => {
    expect(names({ query: 'barbell squat' })[0]).toBe('Barbell Squat');
  });

  it('combines the search with muscle and equipment', () => {
    const results = searchExercises(exercises, {
      query: 'press',
      muscle: 'chest',
      equipment: 'smith',
    });
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((e) => e.muscle === 'chest' && e.equipment === 'smith')).toBe(true);
  });

  it('returns nothing for an unknown move', () => {
    expect(names({ query: 'zzzz' })).toEqual([]);
  });
});

describe('catalog', () => {
  it('only uses muscles and equipment the app knows', () => {
    const muscles = new Set<string>(MUSCLES.map((option) => option.value));
    const equipment = new Set<string>(EQUIPMENT.map((option) => option.value));
    const unknown = catalog.filter((e) => !muscles.has(e.muscle) || !equipment.has(e.equipment));
    expect(unknown).toEqual([]);
  });
});

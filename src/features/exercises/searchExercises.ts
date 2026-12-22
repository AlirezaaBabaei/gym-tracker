import type { Equipment, Exercise, Muscle } from './exercise';

export type ExerciseFilter = {
  query: string;
  muscle: Muscle | 'all';
  equipment: Equipment | 'all';
};

export const NO_FILTER: ExerciseFilter = { query: '', muscle: 'all', equipment: 'all' };

const squash = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

/**
 * Every typed word must appear somewhere in the name, so "pull up" finds both
 * "Pullups" and "Band Assisted Pull-Up". Names that start with the query come
 * first, then shorter names, which tend to be the plain version of a move.
 */
export function searchExercises(exercises: Exercise[], filter: ExerciseFilter): Exercise[] {
  const words = filter.query.split(/\s+/).map(squash).filter(Boolean);
  const start = words.join('');

  const matches = exercises.filter(
    (exercise) =>
      (filter.muscle === 'all' || exercise.muscle === filter.muscle) &&
      (filter.equipment === 'all' || exercise.equipment === filter.equipment) &&
      words.every((word) => squash(exercise.name).includes(word)),
  );
  if (words.length === 0) return matches;

  const rank = (exercise: Exercise) => (squash(exercise.name).startsWith(start) ? 0 : 1);
  return matches.sort((a, b) => rank(a) - rank(b) || a.name.length - b.name.length);
}

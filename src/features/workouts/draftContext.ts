import { createContext, useContext } from 'react';
import type { Draft, RepeatOptions } from './draft';
import type { Workout } from './workout';

export type DraftContextValue = {
  /** The workout in progress, or null when there is none. */
  draft: Draft | null;
  start: () => void;
  /** Starts a new workout from an earlier one. Does nothing while another is in progress. */
  repeat: (workout: Workout, options: RepeatOptions) => void;
  update: (change: (draft: Draft) => Draft) => void;
  discard: () => void;
};

export const DraftContext = createContext<DraftContextValue | null>(null);

export function useDraft(): DraftContextValue {
  const value = useContext(DraftContext);
  if (!value) throw new Error('useDraft needs a DraftProvider above it');
  return value;
}

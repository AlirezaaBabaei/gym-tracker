import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useWeightUnit } from '@/features/settings/weightUnit';
import { clearStorage, readStorage, writeStorage } from '@/shared/lib/storage';
import { createDraft, repeatWorkout, type Draft } from './draft';
import { DraftContext, type DraftContextValue } from './draftContext';

// Raise the version when the shape of a draft changes, so old ones are ignored.
const storageKey = (userId: string) => `gymtracker.draft.v1.${userId}`;

type DraftProviderProps = { userId: string; children: ReactNode };

/**
 * Keeps the workout in progress on this device, so a reload or a dead spot in
 * the gym never loses a set. Render it with `key={userId}`.
 */
export function DraftProvider({ userId, children }: DraftProviderProps) {
  const unit = useWeightUnit();
  const [draft, setDraft] = useState(() => readStorage(storageKey(userId)) as Draft | null);

  useEffect(() => {
    if (draft) writeStorage(storageKey(userId), draft);
    else clearStorage(storageKey(userId));
  }, [draft, userId]);

  const value = useMemo<DraftContextValue>(
    () => ({
      draft,
      start: () => setDraft((current) => current ?? createDraft(unit)),
      repeat: (workout, options) =>
        setDraft((current) => current ?? repeatWorkout(workout, unit, options)),
      update: (change) => setDraft((current) => current && change(current)),
      discard: () => setDraft(null),
    }),
    [draft, unit],
  );

  return <DraftContext value={value}>{children}</DraftContext>;
}

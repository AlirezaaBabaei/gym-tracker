const MAX_WEIGHT = 2000;
const MAX_REPS = 999;

/** Accepts "62.5" and "62,5", since many phone keypads only offer a comma. */
export function parseWeight(text: string): number | null {
  const normalized = text.trim().replace(',', '.');
  if (!/^(\d+\.?\d*|\.\d+)$/.test(normalized)) return null;
  const value = Number(normalized);
  return value <= MAX_WEIGHT ? value : null;
}

export function parseReps(text: string): number | null {
  if (!/^\d+$/.test(text.trim())) return null;
  const value = Number(text);
  return value >= 1 && value <= MAX_REPS ? value : null;
}

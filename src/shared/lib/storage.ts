/** Reads a JSON value from localStorage. Missing or damaged data gives null. */
export function readStorage(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? null : JSON.parse(raw);
  } catch {
    return null;
  }
}

export function writeStorage(key: string, value: unknown): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export function clearStorage(key: string): void {
  localStorage.removeItem(key);
}

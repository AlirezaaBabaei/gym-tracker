import { useSyncExternalStore } from 'react';
import { readStorage, writeStorage } from '@/shared/lib/storage';
import type { WeightUnit } from '@/shared/lib/units';

const KEY = 'gymtracker.unit';
const listeners = new Set<() => void>();

function getWeightUnit(): WeightUnit {
  return readStorage(KEY) === 'lb' ? 'lb' : 'kg';
}

export function setWeightUnit(unit: WeightUnit): void {
  writeStorage(KEY, unit);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The unit weights are shown in on this device. */
export function useWeightUnit(): WeightUnit {
  return useSyncExternalStore(subscribe, getWeightUnit);
}

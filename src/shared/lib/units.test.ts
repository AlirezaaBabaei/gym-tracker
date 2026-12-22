import { describe, expect, it } from 'vitest';
import { formatWeight, fromKg, toKg } from './units';

describe('weight units', () => {
  it('leaves kilograms alone', () => {
    expect(fromKg(toKg(82.5, 'kg'), 'kg')).toBe(82.5);
  });

  it('gives back every pound value exactly as typed', () => {
    for (let pounds = 0; pounds <= 1000; pounds += 2.5) {
      expect(fromKg(toKg(pounds, 'lb'), 'lb')).toBe(pounds);
    }
  });

  it('formats without trailing zeros', () => {
    expect(formatWeight(60, 'kg')).toBe('60');
    expect(formatWeight(62.5, 'kg')).toBe('62.5');
    expect(formatWeight(toKg(135, 'lb'), 'lb')).toBe('135');
  });
});

import { describe, expect, it } from 'vitest';
import { formatDuration, weekOf } from './dates';

describe('formatDuration', () => {
  const start = '2026-12-21T18:00:00Z';

  it('uses minutes under an hour and hours above', () => {
    expect(formatDuration(start, '2026-12-21T18:48:00Z')).toBe('48 min');
    expect(formatDuration(start, '2026-12-21T19:12:00Z')).toBe('1 h 12 min');
  });

  it('never goes negative when the clock moves back', () => {
    expect(formatDuration(start, '2026-12-21T17:00:00Z')).toBe('0 min');
  });
});

describe('weekOf', () => {
  it('starts on Monday, also when asked on a Sunday', () => {
    const week = weekOf(new Date(2026, 11, 27));
    expect(week[0]?.getDate()).toBe(21);
    expect(week[6]?.getDate()).toBe(27);
  });
});

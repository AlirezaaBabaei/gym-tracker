import { describe, expect, it } from 'vitest';
import { linearScale, niceTicks } from './chartScale';

describe('niceTicks', () => {
  it.each([
    [82, 97, [80, 85, 90, 95, 100]],
    [100, 100, [100, 105]],
    [0, 3, [0, 1, 2, 3]],
  ])('covers %d to %d', (min, max, ticks) => expect(niceTicks(min, max)).toEqual(ticks));

  it('never goes below zero', () => {
    expect(niceTicks(1, 60)[0]).toBe(0);
  });
});

describe('linearScale', () => {
  it('maps the domain onto the range, and a single value to its middle', () => {
    expect(linearScale([0, 10], [100, 0])(2.5)).toBe(75);
    expect(linearScale([5, 5], [0, 100])(5)).toBe(50);
  });
});

import { describe, expect, it } from 'vitest';
import { parseReps, parseWeight } from './setInput';

describe('parseWeight', () => {
  it.each([
    ['60', 60],
    ['62.5', 62.5],
    ['62,5', 62.5],
    [' 20. ', 20],
    ['0', 0],
  ])('reads %j as %d', (text, value) => expect(parseWeight(text)).toBe(value));

  it.each(['', 'abc', '-5', '1e3', '9999'])('rejects %j', (text) =>
    expect(parseWeight(text)).toBeNull(),
  );
});

describe('parseReps', () => {
  it('reads whole numbers from 1 up', () => expect(parseReps('12')).toBe(12));
  it.each(['', '0', '2.5', '1000'])('rejects %j', (text) => expect(parseReps(text)).toBeNull());
});

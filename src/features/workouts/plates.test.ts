import { describe, expect, it } from 'vitest';
import { platesPerSide } from './plates';

describe('platesPerSide', () => {
  it.each([
    [20, []],
    [60, [20]],
    [102.5, [25, 15, 1.25]],
    [170, [25, 25, 25]],
  ])('loads %d kg', (weight, plates) => expect(platesPerSide(weight, 'kg')).toEqual(plates));

  it('uses pound plates and a 45 lb bar', () => {
    expect(platesPerSide(225, 'lb')).toEqual([45, 45]);
  });

  it('gives up below the bar or on an impossible weight', () => {
    expect(platesPerSide(15, 'kg')).toBeNull();
    expect(platesPerSide(61, 'kg')).toBeNull();
  });
});

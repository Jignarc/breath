/**
 * lifespan.test.ts — Tests for the AQLI-grounded nibble/gift math.
 * Covers boundaries (0, guideline, large), invalid inputs, and the
 * mutual-exclusion property between nibbled and gifted.
 */
import { describe, expect, it } from 'vitest';
import { minutesGifted, minutesNibbled, WHO_PM25_GUIDELINE } from './lifespan';

describe('minutesNibbled', () => {
  it.each<[number, number]>([
    [0, 0],
    [5, 0],
    [12, 12],
    [25, 35],
    [75, 123],
    [-10, 0],
    [NaN, 0],
    [Infinity, 0],
  ])('minutesNibbled(%s) → %d', (input, expected) => {
    expect(minutesNibbled(input)).toBe(expected);
  });
});

describe('minutesGifted', () => {
  it.each<[number, number]>([
    [2, 5],
    [5, 0],
    [10, 0],
    [NaN, 0],
  ])('minutesGifted(%s) → %d', (input, expected) => {
    expect(minutesGifted(input)).toBe(expected);
  });
});

describe('mutual exclusion', () => {
  it('for any finite non-negative PM2.5, at most one of nibbled/gifted is non-zero', () => {
    const samples = [0, 1, 2, 3, 4, WHO_PM25_GUIDELINE, 6, 10, 25, 75, 250];
    for (const pm25 of samples) {
      const n = minutesNibbled(pm25);
      const g = minutesGifted(pm25);
      expect(n === 0 || g === 0).toBe(true);
      if (pm25 === WHO_PM25_GUIDELINE) {
        expect(n).toBe(0);
        expect(g).toBe(0);
      }
    }
  });
});

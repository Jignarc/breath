/**
 * dailyThing.test.ts — Tests stability per date, pool size, word-length
 * bounds, and voice-compliance (forbidden-word check).
 */
import { describe, expect, it } from 'vitest';
import { DAILY_THINGS, getDailyThing } from './dailyThing';

const FORBIDDEN_WORDS = [
  'killed',
  'died',
  'shaved',
  'lost',
  'dangerous',
  'toxic',
  'deadly',
  'harmful',
  'urgent',
];

describe('getDailyThing stability', () => {
  it('returns the same line for the same date on repeated calls', () => {
    const d = new Date(2026, 4, 19);
    expect(getDailyThing(d)).toBe(getDailyThing(d));
  });
});

describe('getDailyThing rotation', () => {
  it('picks a variety of lines across 60 consecutive days', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 60; i++) {
      seen.add(getDailyThing(new Date(2026, 0, 1 + i)));
    }
    expect(seen.size).toBeGreaterThanOrEqual(10);
  });
});

describe('DAILY_THINGS pool', () => {
  it('contains at least 30 entries', () => {
    expect(DAILY_THINGS.length).toBeGreaterThanOrEqual(30);
  });

  it('every entry is between 8 and 22 words (inclusive)', () => {
    for (const line of DAILY_THINGS) {
      const wordCount = line.trim().split(/\s+/).length;
      expect(wordCount).toBeGreaterThanOrEqual(8);
      expect(wordCount).toBeLessThanOrEqual(22);
    }
  });
});

describe('voice compliance', () => {
  it('no entry contains forbidden words', () => {
    for (const line of DAILY_THINGS) {
      const lower = line.toLowerCase();
      for (const word of FORBIDDEN_WORDS) {
        expect(lower).not.toContain(word);
      }
    }
  });
});

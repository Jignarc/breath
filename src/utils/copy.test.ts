/**
 * copy.test.ts — Tests for date-seeded mood-line rotation and voice rules.
 * Verifies stability per day, sane variety across days, non-empty output,
 * and the forbidden-word check from docs/voice.md.
 */
import { describe, expect, it } from 'vitest';
import type { Band } from '../types/aqi';
import { getMoodLine, MOOD_LINES } from './copy';

const ALL_BANDS: Band[] = [
  'good',
  'moderate',
  'sensitive',
  'unhealthy',
  'very_unhealthy',
  'hazardous',
];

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

describe('getMoodLine stability', () => {
  it('returns the same line for the same band + same date across calls', () => {
    const d = new Date(2026, 4, 19);
    for (const band of ALL_BANDS) {
      const a = getMoodLine(band, d);
      const b = getMoodLine(band, d);
      expect(a).toBe(b);
    }
  });
});

describe('getMoodLine rotation', () => {
  it('produces at least 3 distinct lines across 30 consecutive days', () => {
    for (const band of ALL_BANDS) {
      const seen = new Set<string>();
      for (let i = 0; i < 30; i++) {
        const d = new Date(2026, 0, 1 + i);
        seen.add(getMoodLine(band, d));
      }
      expect(seen.size).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('getMoodLine output', () => {
  it('returns a non-empty string for every band', () => {
    const d = new Date(2026, 4, 19);
    for (const band of ALL_BANDS) {
      const line = getMoodLine(band, d);
      expect(typeof line).toBe('string');
      expect(line.length).toBeGreaterThan(0);
    }
  });

  it('pools are at least 5 lines each', () => {
    for (const band of ALL_BANDS) {
      expect(MOOD_LINES[band].length).toBeGreaterThanOrEqual(5);
    }
  });
});

describe('voice compliance', () => {
  it.each(ALL_BANDS)('%s pool contains no forbidden words', (band) => {
    for (const line of MOOD_LINES[band]) {
      const lower = line.toLowerCase();
      for (const word of FORBIDDEN_WORDS) {
        expect(lower).not.toContain(word);
      }
    }
  });
});

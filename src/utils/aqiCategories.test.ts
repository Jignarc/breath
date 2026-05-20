/**
 * aqiCategories.test.ts — Tests the EPA boundary mapping, invalid-input
 * clamping, and WCAG AA contrast on every band's color pair.
 */
import { describe, expect, it } from 'vitest';
import type { Band } from '../types/aqi';
import { getCategory } from './aqiCategories';

// WCAG 2.1 relative luminance: piecewise transform per channel,
// then weighted sum. Contrast = (L_lighter + 0.05) / (L_darker + 0.05).
function srgbChannel(c8: number): number {
  const c = c8 / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function luminance(hex: string): number {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return 0.2126 * srgbChannel(r) + 0.7152 * srgbChannel(g) + 0.0722 * srgbChannel(b);
}

function contrast(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

describe('getCategory boundaries', () => {
  it.each<[number, Band]>([
    [0, 'good'],
    [50, 'good'],
    [51, 'moderate'],
    [100, 'moderate'],
    [101, 'sensitive'],
    [150, 'sensitive'],
    [151, 'unhealthy'],
    [200, 'unhealthy'],
    [201, 'very_unhealthy'],
    [300, 'very_unhealthy'],
    [301, 'hazardous'],
    [500, 'hazardous'],
  ])('getCategory(%d) → %s', (aqi, expected) => {
    expect(getCategory(aqi).band).toBe(expected);
  });
});

describe('getCategory invalid inputs', () => {
  it('NaN → good', () => {
    expect(getCategory(NaN).band).toBe('good');
  });
  it('negative → good', () => {
    expect(getCategory(-1).band).toBe('good');
  });
  it('Infinity → good (non-finite is clamped to 0 per spec)', () => {
    expect(getCategory(Infinity).band).toBe('good');
  });
});

describe('color contrast (WCAG AA, ≥ 4.5:1)', () => {
  const bands: Band[] = [
    'good',
    'moderate',
    'sensitive',
    'unhealthy',
    'very_unhealthy',
    'hazardous',
  ];
  it.each(bands)('%s text on bg meets 4.5:1', (band) => {
    const aqi =
      band === 'good' ? 0
      : band === 'moderate' ? 75
      : band === 'sensitive' ? 125
      : band === 'unhealthy' ? 175
      : band === 'very_unhealthy' ? 250
      : 400;
    const c = getCategory(aqi);
    expect(c.band).toBe(band);
    expect(contrast(c.bgColor, c.textColor)).toBeGreaterThanOrEqual(4.5);
  });
});

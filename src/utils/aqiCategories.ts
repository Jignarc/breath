/**
 * aqiCategories.ts — Map an AQI number to its band, label, color quartet,
 * and advice. Source of truth for the soft watercolor palette used by
 * AqiCard, MoodLine, and TipChip. Pure: no side effects, no I/O.
 *
 * Breakpoints follow the US EPA AQI categories. Palette and labels are
 * intentionally softer than the EPA's saturated colors — see docs/voice.md.
 *
 * Per band:
 *   - bgColor:     the card surface (soft pastel, AA-contrasting with textColor).
 *   - textColor:   the AQI number + label on the card.
 *   - borderColor: ~30% darker than bgColor; anchors the card's edge.
 *   - glowColor:   slightly deeper than bgColor; drives the halo pseudo-elements.
 * All four are hand-picked hex literals; no JS color math.
 */
import type { Band } from '../types/aqi';

export interface Category {
  band: Band;
  label: string;
  bgColor: string;
  textColor: string;
  borderColor: string;
  glowColor: string;
  advice: string;
}

// US EPA AQI breakpoints (inclusive upper bound on each band).
const AQI_MAX_GOOD = 50;
const AQI_MAX_MODERATE = 100;
const AQI_MAX_SENSITIVE = 150;
const AQI_MAX_UNHEALTHY = 200;
const AQI_MAX_VERY_UNHEALTHY = 300;

const CATEGORIES: Record<Band, Category> = {
  good: {
    band: 'good',
    label: 'fresh',
    bgColor: '#B8DDB2',
    textColor: '#1F3D23',
    borderColor: '#85B57E',
    glowColor: '#9DD494',
    advice: 'Open a window — the air wants to come in.',
  },
  moderate: {
    band: 'moderate',
    label: 'soft',
    bgColor: '#F5E08A',
    textColor: '#5A4A1A',
    borderColor: '#D4B848',
    glowColor: '#EFD466',
    advice: 'Fine for a stroll. Fine for almost everything.',
  },
  sensitive: {
    band: 'sensitive',
    label: 'hazy',
    bgColor: '#F2B373',
    textColor: '#5C2E0E',
    borderColor: '#D08A45',
    glowColor: '#EA9F5A',
    advice: 'If running, take it gentle today.',
  },
  unhealthy: {
    band: 'unhealthy',
    label: 'thick',
    bgColor: '#F09B8E',
    textColor: '#5E1F18',
    borderColor: '#C76A5C',
    glowColor: '#E68473',
    advice: 'A good day to sip tea inside.',
  },
  very_unhealthy: {
    band: 'very_unhealthy',
    label: 'heavy',
    bgColor: '#C29ACE',
    textColor: '#2E1B3D',
    borderColor: '#9870A8',
    glowColor: '#B585C4',
    advice: 'Keep windows tucked in. Plants will understand.',
  },
  // Palette deviation: user-spec'd cream text #FAF7F2 against #9A75B0
  // measures ~3.5:1 and fails WCAG AA. Per the user's fallback rule
  // ("if any pair fails, darken textColor; do not lighten bgColor"),
  // using dark plum #1A0E26 (~4.9:1) and keeping the user's bgColor.
  hazardous: {
    band: 'hazardous',
    label: 'smothered',
    bgColor: '#9A75B0',
    textColor: '#1A0E26',
    borderColor: '#6E4F85',
    glowColor: '#825898',
    advice: 'Cosy indoors. A mask helps if you must wander.',
  },
};

/**
 * Return the soft category (band + label + colors + advice) for an AQI.
 * Non-finite or negative inputs are treated as 0 (returns "good").
 *
 * @param aqi - US EPA Air Quality Index value (0..500+)
 * @returns The Category for this AQI band
 * @example
 *   getCategory(72).label;   // "soft"
 *   getCategory(NaN).band;   // "good"
 */
export function getCategory(aqi: number): Category {
  const clean = Number.isFinite(aqi) ? Math.max(aqi, 0) : 0;
  if (clean <= AQI_MAX_GOOD) return CATEGORIES.good;
  if (clean <= AQI_MAX_MODERATE) return CATEGORIES.moderate;
  if (clean <= AQI_MAX_SENSITIVE) return CATEGORIES.sensitive;
  if (clean <= AQI_MAX_UNHEALTHY) return CATEGORIES.unhealthy;
  if (clean <= AQI_MAX_VERY_UNHEALTHY) return CATEGORIES.very_unhealthy;
  return CATEGORIES.hazardous;
}

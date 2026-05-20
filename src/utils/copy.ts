/**
 * copy.ts — Pick one mood line per AQI band per day, stable for the day.
 * Pure: same band + same date → same string. The line pools are lifted
 * verbatim from docs/voice.md. No external dependencies, no randomness.
 */
import type { Band } from '../types/aqi';

export const MOOD_LINES: Record<Band, readonly string[]> = {
  good: [
    'The air outside is doing a happy little stretch today.',
    'Your lungs are about to have a really nice time.',
    'The sky is being especially kind this morning.',
    'A clear breath day — open a window, say hello.',
    'The air is practically holding the door for you.',
  ],
  moderate: [
    'A soft haze is wandering by — nothing to fuss about.',
    'The air is napping somewhere between fresh and fine.',
    'A perfectly ordinary breathing day.',
    'The sky is wearing a light cardigan today.',
    "Air's a little muffled, like the world through a sweater.",
  ],
  sensitive: [
    'The sky is having a quiet moment. Maybe take it slow.',
    "If you've got sensitive lungs, today's a 'sit by the window' kind of day.",
    'The air is a touch tired — be tender with it.',
    'Gentle pace today. The sky will perk back up.',
    "A soft 'maybe not the long run' kind of afternoon.",
  ],
  unhealthy: [
    "Today's air is a bit prickly — your couch is calling.",
    'The sky is in a mood. Indoor cup of tea recommended.',
    "Air's feeling crowded out there. Maybe stay tucked in.",
    'Today is for blankets and slow projects.',
    'The air is mumbling. Best not to ask it questions.',
  ],
  very_unhealthy: [
    "The sky needs a nap. Let's keep windows tucked in.",
    "Air's having a really big feeling today. Be gentle with yourself.",
    'The outside is overwhelmed. Inside is your friend.',
    "A 'soup and slippers' kind of sky.",
    'The air would like to apologize for itself.',
  ],
  hazardous: [
    'The air is having a really big feeling today. Indoor day, friend.',
    'The sky is wrestling something out. Best to let it.',
    "A 'close the curtains and bake bread' kind of sky.",
    "The air would prefer some space today. Let's give it some.",
    'Today, the outside is for the brave and the necessary.',
  ],
} as const;

// FNV-1a 32-bit string hash. Tiny, dependency-free, good enough for
// "stable-per-day rotation" — collision resistance is not a goal.
const FNV_OFFSET_BASIS = 2166136261;
const FNV_PRIME = 16777619;

function fnv1a(str: string): number {
  let h = FNV_OFFSET_BASIS;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, FNV_PRIME);
  }
  return h >>> 0;
}

function localDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Pick one mood line for the band, stable for the calling day.
 * Same band + same local date → same line; next day may differ.
 *
 * @param band - The AQI band (from getCategory)
 * @param date - Optional Date; defaults to now. Local-time YYYY-MM-DD is used.
 * @returns A user-facing string from MOOD_LINES[band]
 * @example
 *   getMoodLine('good');  // "The sky is being especially kind this morning."
 */
export function getMoodLine(band: Band, date: Date = new Date()): string {
  const pool = MOOD_LINES[band];
  const key = `${band}-${localDateKey(date)}`;
  const index = fnv1a(key) % pool.length;
  return pool[index] as string;
}

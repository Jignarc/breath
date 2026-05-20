/**
 * MoodLine.tsx — One italic, serif sentence under the AqiCard.
 * Picks a date-stable line from utils/copy for the given band. Renders
 * nothing if band is null (loading). Visually lighter than the card so
 * the number stays the hero.
 */
import type { Band } from '../types/aqi';
import { getMoodLine } from '../utils/copy';

interface MoodLineProps {
  band: Band | null;
}

/**
 * Render the band's mood line (italic, muted, centered).
 *
 * @param props - Component props
 * @param props.band - The AQI band, or null while loading
 * @returns A <p> with the mood line, or null when band is missing
 * @example
 *   <MoodLine band={category?.band ?? null} />
 */
export default function MoodLine({ band }: MoodLineProps): JSX.Element | null {
  if (!band) return null;
  return (
    <p
      className="text-center font-serif text-base italic leading-relaxed md:text-lg"
      style={{ color: 'var(--color-muted)' }}
    >
      {getMoodLine(band)}
    </p>
  );
}

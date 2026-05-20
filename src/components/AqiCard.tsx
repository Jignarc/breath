/**
 * AqiCard.tsx — Hero card: big serif AQI number, lowercase band label,
 * watercolor background colored by getCategory(reading.value), and a
 * corner freshness tag. The entire card is a button: tap (or Enter/Space)
 * crossfades to a short explanation of the band; tap again to return.
 * Mouse users see a hover lift via .aqi-card-frame; touch users see an
 * inline ⓘ hint at the bottom-right of each face. Pure presentation —
 * no data fetch. Tracks "now" once a minute so the freshness phrase
 * updates while the tab is open.
 */
import { type CSSProperties, useEffect, useState } from 'react';
import type { AqiReading } from '../types/aqi';
import { getCategory } from '../utils/aqiCategories';
import { BAND_EXPLANATIONS } from '../utils/bandExplanations';
import { Skeleton } from './Skeleton';

const TICK_MS = 60_000;
// Cream + ink come from the existing design tokens (T0.2).
const LOADING_BG = '#FAF7F2';
const LOADING_FG = '#2A2520';
// Muted warm tan; visibly anchors the skeleton card on the cream page.
const LOADING_BORDER = '#E8E0D4';

interface AqiCardProps {
  reading: AqiReading | null;
  loading: boolean;
}

function relativeUpdated(iso: string, now: number): string {
  const t = new Date(iso).getTime();
  if (!Number.isFinite(t)) return '';
  const minutes = Math.max(0, Math.floor((now - t) / 60_000));
  if (minutes < 1) return 'updated a moment ago';
  if (minutes < 60) return `updated ${minutes} min ago`;
  return 'updated about an hour ago';
}

/**
 * The hero card. Shows AQI number + band label colored by the soft
 * watercolor palette, and a tap-to-reveal explanation on the back face.
 *
 * @param props - Component props
 * @param props.reading - Latest AQI reading or null while loading
 * @param props.loading - True if a fetch is in flight
 * @returns The card element (a single <button> with chrome inside)
 * @example
 *   <AqiCard reading={reading} loading={!reading} />
 */
export default function AqiCard({ reading, loading }: AqiCardProps): JSX.Element {
  const [now, setNow] = useState(() => Date.now());
  const [showExplanation, setShowExplanation] = useState(false);

  useEffect(() => {
    if (!reading) return;
    const id = setInterval(() => setNow(Date.now()), TICK_MS);
    return () => clearInterval(id);
  }, [reading]);

  const category = reading ? getCategory(reading.value) : null;
  const bg = category ? category.bgColor : LOADING_BG;
  const fg = category ? category.textColor : LOADING_FG;
  const glow = category ? category.glowColor : LOADING_BG;
  const border = category ? category.borderColor : LOADING_BORDER;
  const showSkeleton = loading || !reading;

  return (
    <button
      type="button"
      onClick={() => setShowExplanation((s) => !s)}
      disabled={showSkeleton}
      aria-label="tap to learn what this means"
      aria-pressed={showExplanation}
      className="aqi-card-frame block w-full rounded-3xl border-0 bg-transparent p-0 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-current"
    >
      <div
        className="aqi-card relative rounded-3xl p-8 md:p-10"
        style={
          {
            backgroundColor: bg,
            color: fg,
            '--glow-color': glow,
            '--card-border': border,
          } as CSSProperties
        }
      >
        {reading && (
          <div
            className={`absolute right-4 top-4 text-xs motion-safe:transition-opacity motion-safe:duration-[400ms] md:right-6 md:top-6 ${
              showExplanation ? 'opacity-0' : 'opacity-60'
            }`}
          >
            {relativeUpdated(reading.timestamp, now)}
          </div>
        )}

        {showSkeleton ? (
          <div className="flex flex-col gap-3">
            <Skeleton className="h-[4.5rem] w-40 md:h-[6rem] md:w-48" />
            <Skeleton className="h-3 w-24" />
          </div>
        ) : (
          category &&
          reading && (
            <div className="grid">
              <div
                className={`col-start-1 row-start-1 flex flex-col motion-safe:transition-opacity motion-safe:duration-[400ms] ${
                  showExplanation ? 'opacity-0' : 'opacity-100'
                }`}
                aria-hidden={showExplanation}
              >
                <div className="flex flex-col gap-2">
                  <span className="font-serif text-7xl font-medium leading-tight md:text-8xl">
                    {reading.value}
                  </span>
                  <span className="text-sm tracking-widest">{category.label}</span>
                </div>
                <p
                  aria-hidden="true"
                  className="mt-auto self-end font-serif text-xs italic opacity-50"
                >
                  ⓘ tap to learn more
                </p>
              </div>

              <div
                className={`col-start-1 row-start-1 flex flex-col gap-4 motion-safe:transition-opacity motion-safe:duration-[400ms] ${
                  showExplanation ? 'opacity-100' : 'opacity-0'
                }`}
                aria-hidden={!showExplanation}
              >
                <p className="text-center font-serif text-base leading-relaxed md:text-lg">
                  {BAND_EXPLANATIONS[category.band]}
                </p>
                <p
                  aria-hidden="true"
                  className="mt-auto self-end font-serif text-xs italic opacity-50"
                >
                  ⓘ tap to return
                </p>
              </div>
            </div>
          )
        )}
      </div>
    </button>
  );
}

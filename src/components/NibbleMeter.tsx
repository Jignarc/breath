/**
 * NibbleMeter.tsx — Animated readout of minutes nibbled or gifted today.
 * Pure presentation: takes pm25 + loading, calls utils/lifespan.
 * Three render branches:
 *   - loading=true → cream skeletons for the number + label.
 *   - !loading && pm25===null → italic "sleeping today" note.
 *   - otherwise → animated number + label.
 * Respects prefers-reduced-motion via the Skeleton CSS animation gate
 * and the count-up effect's own matchMedia check.
 */
import { useEffect, useState } from 'react';
import { minutesGifted, minutesNibbled } from '../utils/lifespan';
import { Skeleton } from './Skeleton';

const ANIMATION_MS = 1200;

interface NibbleMeterProps {
  pm25: number | null;
  loading: boolean;
}

/**
 * Big-serif minutes counter, a skeleton when loading, or a quiet italic
 * note when the station doesn't report PM2.5.
 *
 * @param props - Component props
 * @param props.pm25 - PM2.5 in µg/m³, or null when unreported / loading
 * @param props.loading - True while AQI is being fetched
 * @returns Centered column: skeletons, sleeping note, or number+label
 * @example
 *   <NibbleMeter pm25={reading.pm25} loading={!reading} />
 */
export default function NibbleMeter({ pm25, loading }: NibbleMeterProps): JSX.Element {
  const nibbled = pm25 !== null ? minutesNibbled(pm25) : 0;
  const gifted = pm25 !== null ? minutesGifted(pm25) : 0;
  const mode: 'nibbled' | 'gifted' = gifted > 0 ? 'gifted' : 'nibbled';
  const target = mode === 'gifted' ? gifted : nibbled;

  const [displayed, setDisplayed] = useState(target);

  useEffect(() => {
    if (pm25 === null) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setDisplayed(target);
      return;
    }
    const easeOut = (t: number): number => 1 - Math.pow(1 - t, 3);
    const start = performance.now();
    let raf = 0;
    const tick = (now: number): void => {
      const t = Math.min((now - start) / ANIMATION_MS, 1);
      setDisplayed(Math.round(target * easeOut(t)));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    setDisplayed(0);
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [pm25, target]);

  if (loading) {
    return (
      <div className="flex flex-col items-center gap-2 text-center">
        <Skeleton className="h-16 w-24 md:h-20 md:w-28" />
        <Skeleton className="h-3 w-32" />
      </div>
    );
  }

  // Sleeping case: AQI loaded but this station doesn't report PM2.5.
  if (pm25 === null) {
    return (
      <div className="flex flex-col items-center gap-2 text-center">
        <p
          className="font-serif text-sm italic"
          style={{ color: 'var(--color-muted)' }}
        >
          this station doesn&apos;t report fine particles — minutes are sleeping today
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <span className="nibble-number font-serif text-6xl text-ink tabular-nums md:text-7xl">
        {displayed}
      </span>
      <span className="text-sm text-muted">
        minutes {mode} today{mode === 'gifted' ? ' 🌿' : ''}
      </span>
    </div>
  );
}

/**
 * useAqi.ts — React hook fetching AQI for coordinates with a 10-minute
 * in-memory cache. Coords are rounded to 3 decimals before keying.
 * The cache is module-scoped: fine for one tab; intentionally not
 * persisted across reloads.
 */
import { useCallback, useEffect, useState } from 'react';
import { fetchAqi } from '../services/aqiClient';
import type { AqiError, AqiReading } from '../types/aqi';

export type AqiStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface UseAqiReturn {
  reading: AqiReading | null;
  status: AqiStatus;
  error: AqiError | null;
  refresh: () => void;
}

interface CacheEntry {
  reading: AqiReading;
  fetchedAt: number;
}

const CACHE_TTL_MS = 10 * 60 * 1000;
const cache = new Map<string, CacheEntry>();

function cacheKey(lat: number, lng: number): string {
  return `${lat.toFixed(3)}:${lng.toFixed(3)}`;
}

/**
 * React hook fetching AQI for the given coords. Pass `null` to stay idle.
 * Cached in memory for 10 minutes keyed by coords rounded to 3 decimals.
 *
 * @param coords - `{lat, lng}` or null while location is resolving
 * @returns Stable `{ reading, status, error, refresh }`
 * @example
 *   const { coords } = useLocation();
 *   const { reading, status } = useAqi(coords);
 */
export function useAqi(coords: { lat: number; lng: number } | null): UseAqiReturn {
  const [reading, setReading] = useState<AqiReading | null>(null);
  const [status, setStatus] = useState<AqiStatus>('idle');
  const [error, setError] = useState<AqiError | null>(null);
  const [tick, setTick] = useState(0);

  const lat = coords?.lat;
  const lng = coords?.lng;

  useEffect(() => {
    if (lat === undefined || lng === undefined) {
      setReading(null);
      setStatus('idle');
      setError(null);
      return;
    }

    const key = cacheKey(lat, lng);
    const hit = cache.get(key);
    if (hit && Date.now() - hit.fetchedAt < CACHE_TTL_MS) {
      setReading(hit.reading);
      setError(null);
      setStatus('ready');
      return;
    }

    let cancelled = false;
    setStatus('loading');
    setError(null);
    fetchAqi(lat, lng).then((r) => {
      if (cancelled) return;
      if (r.error) {
        setReading(null);
        setError(r.error);
        setStatus('error');
      } else {
        cache.set(key, { reading: r.data, fetchedAt: Date.now() });
        setReading(r.data);
        setError(null);
        setStatus('ready');
      }
    });
    return () => {
      cancelled = true;
    };
  }, [lat, lng, tick]);

  const refresh = useCallback(() => {
    if (lat !== undefined && lng !== undefined) {
      cache.delete(cacheKey(lat, lng));
    }
    setTick((t) => t + 1);
  }, [lat, lng]);

  return { reading, status, error, refresh };
}

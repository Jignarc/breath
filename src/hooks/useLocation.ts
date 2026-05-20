/**
 * useLocation.ts — React hook wrapping locationClient.getLocation().
 * Exposes coords + status + error + refresh + manual override.
 * No JSX. No data fetching beyond geolocation (AQI is useAqi's job).
 */
import { useCallback, useEffect, useState } from 'react';
import { getLocation } from '../services/locationClient';
import type { LocationCoords, LocationError } from '../types/aqi';

export type LocationStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface UseLocationReturn {
  coords: LocationCoords | null;
  status: LocationStatus;
  error: LocationError | null;
  refresh: () => void;
  setManualCoords: (lat: number, lng: number, label?: string) => void;
}

/**
 * React hook that resolves the user's location via GPS → IP fallback.
 * Re-fires on `refresh()`; can be overridden via `setManualCoords`.
 *
 * @returns Stable `{ coords, status, error, refresh, setManualCoords }`
 * @example
 *   const { coords, status, error, refresh } = useLocation();
 *   if (status === 'loading') return <Spinner />;
 *   if (coords) return <AqiCardFor coords={coords} />;
 */
export function useLocation(): UseLocationReturn {
  const [coords, setCoords] = useState<LocationCoords | null>(null);
  const [status, setStatus] = useState<LocationStatus>('idle');
  const [error, setError] = useState<LocationError | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    setError(null);
    getLocation().then((r) => {
      if (cancelled) return;
      if (r.error) {
        setCoords(null);
        setError(r.error);
        setStatus('error');
      } else {
        setCoords(r.data);
        setError(null);
        setStatus('ready');
      }
    });
    return () => {
      cancelled = true;
    };
  }, [tick]);

  const refresh = useCallback(() => {
    setTick((t) => t + 1);
  }, []);

  const setManualCoords = useCallback(
    (lat: number, lng: number, label?: string) => {
      setCoords({ lat, lng, source: 'manual', label });
      setError(null);
      setStatus('ready');
    },
    [],
  );

  return { coords, status, error, refresh, setManualCoords };
}

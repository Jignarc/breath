/**
 * locationClient.ts — Gets the user's coordinates.
 * Tries the browser Geolocation API first; falls back to IP-based
 * geolocation (city-level approximate) on timeout/unavailable. Never throws.
 */
import type { LocationError, LocationErrorCode, LocationResult } from '../types/aqi';

// ipapi.co returns city-level latitude/longitude based on the request's IP.
// Accuracy ~city radius, not street-level — good enough for AQI station lookup.
const IPAPI_URL = 'https://ipapi.co/json/';
const GPS_TIMEOUT_MS = 5_000;
const GPS_MAX_AGE_MS = 300_000;

// W3C Geolocation error code for PERMISSION_DENIED.
const GEO_PERMISSION_DENIED = 1;

const MESSAGES: Record<LocationErrorCode, string> = {
  denied: "We couldn't find you, but you can tell us where to look.",
  unavailable: 'The map wandered off. Want to tell us where to look?',
  timeout: 'The map is taking its time. Want to tell us where to look?',
};

function err(code: LocationErrorCode): { error: LocationError } {
  return { error: { code, message: MESSAGES[code] } };
}

type GpsOutcome =
  | { kind: 'ok'; lat: number; lng: number }
  | { kind: 'denied' }
  | { kind: 'fallback' };

function tryGps(): Promise<GpsOutcome> {
  return new Promise((resolve) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      resolve({ kind: 'fallback' });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({ kind: 'ok', lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (e) => resolve(e.code === GEO_PERMISSION_DENIED ? { kind: 'denied' } : { kind: 'fallback' }),
      {
        enableHighAccuracy: false,
        timeout: GPS_TIMEOUT_MS,
        maximumAge: GPS_MAX_AGE_MS,
      },
    );
  });
}

async function ipFallback(): Promise<LocationResult> {
  try {
    const res = await fetch(IPAPI_URL);
    if (!res.ok) return err('unavailable');
    const body = (await res.json()) as unknown;
    if (typeof body !== 'object' || body === null) return err('unavailable');
    const o = body as { latitude?: unknown; longitude?: unknown };
    if (typeof o.latitude !== 'number' || !Number.isFinite(o.latitude)) return err('unavailable');
    if (typeof o.longitude !== 'number' || !Number.isFinite(o.longitude)) return err('unavailable');
    return { data: { lat: o.latitude, lng: o.longitude, source: 'ip' } };
  } catch {
    return err('unavailable');
  }
}

/**
 * Get the user's coordinates: GPS first, then IP fallback. Never throws.
 *
 * @returns A discriminated union — check `error` before reading `data`
 * @example
 *   const r = await getLocation();
 *   if (r.error) askUserForCity(); else fetchAqi(r.data.lat, r.data.lng);
 */
export async function getLocation(): Promise<LocationResult> {
  const g = await tryGps();
  if (g.kind === 'ok') return { data: { lat: g.lat, lng: g.lng, source: 'gps' } };
  if (g.kind === 'denied') return err('denied');
  return ipFallback();
}

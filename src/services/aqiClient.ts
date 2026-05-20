/**
 * aqiClient.ts — Browser-side client for the /api/aqi proxy.
 * Fetches AQI for given coords, maps the WAQI shape to AqiReading.
 * Never throws — returns AqiResult so consumers handle both branches.
 */
import type { AqiError, AqiErrorCode, AqiReading, AqiResult } from '../types/aqi';

const MESSAGES: Record<AqiErrorCode, string> = {
  no_station: 'The nearest air station is shy today. Try a bigger town?',
  network: "The air took a coffee break. We'll try again in a moment.",
  invalid_input: 'We need a place to look. Try sharing your location?',
  config: 'Something wandered off. Want to try again?',
  unknown: 'Something wandered off. Want to try again?',
};

function err(code: AqiErrorCode): { error: AqiError } {
  return { error: { code, message: MESSAGES[code] } };
}

function codeForStatus(status: number): AqiErrorCode {
  if (status === 400) return 'invalid_input';
  if (status === 404) return 'no_station';
  if (status === 500) return 'config';
  return 'unknown';
}

function mapToReading(body: unknown, lat: number, lng: number): { data: AqiReading } | null {
  if (typeof body !== 'object' || body === null) return null;
  const root = body as { status?: unknown; data?: unknown };
  if (root.status !== 'ok' || typeof root.data !== 'object' || root.data === null) return null;
  const d = root.data as {
    aqi?: unknown;
    iaqi?: { pm25?: { v?: unknown }; pm10?: { v?: unknown } };
    city?: { name?: unknown };
    time?: { iso?: unknown };
  };
  if (typeof d.aqi !== 'number' || !Number.isFinite(d.aqi)) return null;
  if (typeof d.city?.name !== 'string') return null;
  if (typeof d.time?.iso !== 'string') return null;
  const pm25 = typeof d.iaqi?.pm25?.v === 'number' ? d.iaqi.pm25.v : null;
  const pm10 = typeof d.iaqi?.pm10?.v === 'number' ? d.iaqi.pm10.v : null;
  return {
    data: {
      value: d.aqi,
      pm25,
      pm10,
      stationName: d.city.name,
      timestamp: d.time.iso,
      lat,
      lng,
    },
  };
}

/**
 * Fetch AQI for the given coordinates via /api/aqi. Never throws.
 *
 * @param lat - Latitude in degrees, -90 to 90
 * @param lng - Longitude in degrees, -180 to 180
 * @returns A discriminated union — check `error` before reading `data`
 * @example
 *   const r = await fetchAqi(40.7, -74);
 *   if (r.error) showMood(r.error); else show(r.data);
 */
export async function fetchAqi(lat: number, lng: number): Promise<AqiResult> {
  let res: Response;
  try {
    res = await fetch(`/api/aqi?lat=${lat}&lng=${lng}`);
  } catch {
    return err('network');
  }

  let body: unknown;
  try {
    body = await res.json();
  } catch {
    return err('unknown');
  }

  if (!res.ok) return err(codeForStatus(res.status));

  const reading = mapToReading(body, lat, lng);
  return reading ?? err('unknown');
}

/**
 * api/aqi.ts — Vercel serverless proxy for WAQI air-quality data.
 * Hides WAQI_TOKEN from the browser. Validates lat/lng. Maps upstream
 * results to friendly response codes. Edge-cached for 5 minutes.
 */
import type { VercelRequest, VercelResponse } from '@vercel/node';

type ErrorCode = 'config' | 'bad_request' | 'no_station' | 'upstream';

const FRIENDLY: Record<ErrorCode, string> = {
  config: 'WAQI_TOKEN not configured',
  bad_request: 'lat and lng must be finite numbers within their geographic ranges',
  no_station: 'the nearest air station is shy today',
  upstream: 'the air took a coffee break — please try again in a moment',
};

const LAT_MIN = -90;
const LAT_MAX = 90;
const LNG_MIN = -180;
const LNG_MAX = 180;

// Edge cache: 5 minutes fresh, 10 minutes stale-while-revalidate.
const CACHE_CONTROL = 'public, s-maxage=300, stale-while-revalidate=600';

function parseCoord(raw: unknown, min: number, max: number): number | null {
  if (typeof raw !== 'string' || raw.trim() === '') return null;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < min || n > max) return null;
  return n;
}

function fail(res: VercelResponse, status: number, code: ErrorCode): void {
  res.status(status).json({ error: { code, message: FRIENDLY[code] } });
}

/**
 * Vercel serverless handler proxying GET /api/aqi?lat&lng to WAQI.
 * Never throws; every failure mode returns a friendly JSON error envelope.
 *
 * @param req - VercelRequest with `query.lat` and `query.lng` as strings
 * @param res - VercelResponse; response is written via res.status().json()
 * @returns A promise that resolves once the response has been sent
 * @example
 *   curl 'http://localhost:3000/api/aqi?lat=40.7&lng=-74.0'
 */
export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  const token = process.env.WAQI_TOKEN;
  if (!token) return fail(res, 500, 'config');

  const lat = parseCoord(req.query.lat, LAT_MIN, LAT_MAX);
  const lng = parseCoord(req.query.lng, LNG_MIN, LNG_MAX);
  if (lat === null || lng === null) return fail(res, 400, 'bad_request');

  const upstreamUrl = `https://api.waqi.info/feed/geo:${lat};${lng}/?token=${encodeURIComponent(token)}`;

  let upstream: Response;
  try {
    upstream = await fetch(upstreamUrl);
  } catch {
    return fail(res, 502, 'upstream');
  }
  if (!upstream.ok) return fail(res, 502, 'upstream');

  let body: unknown;
  try {
    body = await upstream.json();
  } catch {
    return fail(res, 502, 'upstream');
  }

  if (typeof body !== 'object' || body === null || !('status' in body)) {
    return fail(res, 502, 'upstream');
  }
  const status = (body as { status: unknown }).status;
  if (status === 'error' || status === 'nodata') return fail(res, 404, 'no_station');
  if (status !== 'ok') return fail(res, 502, 'upstream');

  res.setHeader('Cache-Control', CACHE_CONTROL);
  res.status(200).json(body);
}

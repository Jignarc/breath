/**
 * geocodeClient.ts — OpenStreetMap Nominatim wrapper.
 * Exposes:
 *   - geocodeSearch(query, limit=5) → list of matches (empty array OK).
 *   - geocode(query) → first match, with not_found error on empty.
 * Both never throw. Per Nominatim usage policy we identify ourselves
 * with a User-Agent (browsers strip user-set UA on fetch(), so the
 * browser's own UA reaches the server — fine for our low-volume use).
 */
import type {
  GeocodeError,
  GeocodeErrorCode,
  GeocodeReturn,
  GeocodeSearchResult,
  GeocodeSearchReturn,
} from '../types/aqi';

const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';
const USER_AGENT = 'Breath/1.0 (https://github.com/jignagit/breath)';
const DEFAULT_LIMIT = 5;

const MESSAGES: Record<GeocodeErrorCode, string> = {
  not_found: "We couldn't find that place. Try a nearby city?",
  network: 'The map took a coffee break. Try again in a moment?',
};

function err(code: GeocodeErrorCode): { error: GeocodeError } {
  return { error: { code, message: MESSAGES[code] } };
}

function mapResult(raw: unknown): GeocodeSearchResult | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const r = raw as { lat?: unknown; lon?: unknown; display_name?: unknown };
  // Nominatim returns lat/lon as strings ("35.6895") and uses 'lon' not 'lng'.
  const lat = typeof r.lat === 'string' ? Number(r.lat) : NaN;
  const lng = typeof r.lon === 'string' ? Number(r.lon) : NaN;
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (typeof r.display_name !== 'string') return null;
  return { lat, lng, displayName: r.display_name };
}

/**
 * Search Nominatim for matching places. Empty array is a valid result
 * (the user typed something with no match), NOT an error.
 *
 * @param query - Free-text city name
 * @param limit - Max results to return; default 5
 * @returns A discriminated union — `data: []` is success, network is error
 * @example
 *   const r = await geocodeSearch('Tok', 5);
 *   if (r.data) renderDropdown(r.data);
 */
export async function geocodeSearch(
  query: string,
  limit: number = DEFAULT_LIMIT,
): Promise<GeocodeSearchReturn> {
  const url = `${NOMINATIM_URL}?q=${encodeURIComponent(query)}&format=json&limit=${limit}`;
  let res: Response;
  try {
    res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
  } catch {
    return { error: { code: 'network', message: MESSAGES.network } };
  }
  if (!res.ok) {
    return { error: { code: 'network', message: MESSAGES.network } };
  }
  let body: unknown;
  try {
    body = await res.json();
  } catch {
    return { error: { code: 'network', message: MESSAGES.network } };
  }
  if (!Array.isArray(body)) return { data: [] };
  const mapped: GeocodeSearchResult[] = [];
  for (const item of body) {
    const r = mapResult(item);
    if (r) mapped.push(r);
  }
  return { data: mapped };
}

/**
 * Geocode a single place via geocodeSearch. Empty results map to
 * `{ error: { code: 'not_found' } }` for callers that need a "must
 * resolve to a single location" guarantee.
 *
 * @param query - User-entered place name
 * @returns First match, or not_found / network error
 * @example
 *   const r = await geocode('Tokyo');
 *   if (r.data) panTo(r.data.lat, r.data.lng);
 */
export async function geocode(query: string): Promise<GeocodeReturn> {
  const r = await geocodeSearch(query, 1);
  if (r.error) return r;
  const first = r.data[0];
  if (!first) return err('not_found');
  return { data: first };
}

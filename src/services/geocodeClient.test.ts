/**
 * geocodeClient.test.ts — Covers geocodeSearch (multi-result) and the
 * geocode wrapper, including empty-array success and network failure.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { geocode, geocodeSearch } from './geocodeClient';

const tokyo = { lat: '35.6895', lon: '139.6917', display_name: 'Tokyo, Japan' };
const osaka = { lat: '34.6937', lon: '135.5023', display_name: 'Osaka, Japan' };

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn());
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe('geocodeSearch', () => {
  it('returns mapped results (up to limit)', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(jsonResponse([tokyo, osaka]));
    const r = await geocodeSearch('Japan', 5);
    expect(r.error).toBeUndefined();
    expect(r.data).toHaveLength(2);
    expect(r.data?.[0]).toEqual({
      lat: 35.6895,
      lng: 139.6917,
      displayName: 'Tokyo, Japan',
    });
  });

  it('empty array is valid data, not an error', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(jsonResponse([]));
    const r = await geocodeSearch('asdfqwer');
    expect(r.error).toBeUndefined();
    expect(r.data).toEqual([]);
  });

  it('network failure returns network error', async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new TypeError('fetch failed'));
    const r = await geocodeSearch('Tokyo');
    expect(r.error?.code).toBe('network');
    expect(r.error?.message).toMatch(/coffee break/);
  });
});

describe('geocode (regression — unchanged from T3.5 callers)', () => {
  it('happy path returns first result', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(jsonResponse([tokyo]));
    const r = await geocode('Tokyo');
    expect(r.data?.displayName).toBe('Tokyo, Japan');
    expect(r.data?.lat).toBe(35.6895);
  });

  it('empty array maps to not_found', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(jsonResponse([]));
    const r = await geocode('asdfqwer');
    expect(r.error?.code).toBe('not_found');
  });

  it('network failure surfaces as network error', async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new TypeError('fetch failed'));
    const r = await geocode('Tokyo');
    expect(r.error?.code).toBe('network');
  });
});

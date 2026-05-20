/**
 * locationClient.test.ts — Tests for GPS → IP fallback location resolution.
 * Stubs navigator.geolocation and global fetch via vi.stubGlobal.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getLocation } from './locationClient';

type SuccessCb = (pos: { coords: { latitude: number; longitude: number } }) => void;
type ErrorCb = (e: { code: number }) => void;

function stubGeo(handler: (s: SuccessCb, e: ErrorCb) => void): void {
  vi.stubGlobal('navigator', { geolocation: { getCurrentPosition: handler } });
}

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

describe('getLocation', () => {
  it('GPS success returns source: gps', async () => {
    stubGeo((s) => s({ coords: { latitude: 40.7, longitude: -74 } }));
    const r = await getLocation();
    expect(r.error).toBeUndefined();
    expect(r.data).toEqual({ lat: 40.7, lng: -74, source: 'gps' });
  });

  it('GPS denial returns code: denied without IP fallback', async () => {
    stubGeo((_s, e) => e({ code: 1 }));
    const r = await getLocation();
    expect(r.error?.code).toBe('denied');
    expect(r.error?.message).toMatch(/tell us where/);
    expect(vi.mocked(fetch)).not.toHaveBeenCalled();
  });

  it('GPS timeout falls back to IP and returns source: ip', async () => {
    stubGeo((_s, e) => e({ code: 3 }));
    vi.mocked(fetch).mockResolvedValueOnce(
      jsonResponse({ latitude: 51.5, longitude: -0.12 }),
    );
    const r = await getLocation();
    expect(r.error).toBeUndefined();
    expect(r.data).toEqual({ lat: 51.5, lng: -0.12, source: 'ip' });
  });

  it('GPS timeout and IP failure returns code: unavailable', async () => {
    stubGeo((_s, e) => e({ code: 3 }));
    vi.mocked(fetch).mockRejectedValueOnce(new TypeError('fetch failed'));
    const r = await getLocation();
    expect(r.error?.code).toBe('unavailable');
  });
});

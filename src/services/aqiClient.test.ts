/**
 * aqiClient.test.ts — Tests for the AQI client's six failure modes
 * and happy path. Stubs the global fetch via vi.stubGlobal.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchAqi } from './aqiClient';

const okBody = {
  status: 'ok',
  data: {
    aqi: 56,
    iaqi: { pm25: { v: 12.3 }, pm10: { v: 18 } },
    city: { name: 'New York' },
    time: { iso: '2026-05-19T12:00:00Z' },
  },
};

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

describe('fetchAqi', () => {
  it('happy path returns a parsed AqiReading', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(jsonResponse(okBody));
    const r = await fetchAqi(40.7, -74);
    expect(r.error).toBeUndefined();
    expect(r.data).toEqual({
      value: 56,
      pm25: 12.3,
      pm10: 18,
      stationName: 'New York',
      timestamp: '2026-05-19T12:00:00Z',
      lat: 40.7,
      lng: -74,
    });
  });

  it('network failure maps to network error', async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new TypeError('fetch failed'));
    const r = await fetchAqi(40.7, -74);
    expect(r.error?.code).toBe('network');
    expect(r.error?.message).toMatch(/coffee break/);
  });

  it('400 from proxy maps to invalid_input', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      jsonResponse({ error: { code: 'bad_request' } }, 400),
    );
    const r = await fetchAqi(40.7, -74);
    expect(r.error?.code).toBe('invalid_input');
  });

  it('404 from proxy maps to no_station', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      jsonResponse({ error: { code: 'no_station' } }, 404),
    );
    const r = await fetchAqi(40.7, -74);
    expect(r.error?.code).toBe('no_station');
    expect(r.error?.message).toMatch(/shy/);
  });

  it('malformed JSON maps to unknown', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      new Response('not json', { status: 200 }),
    );
    const r = await fetchAqi(40.7, -74);
    expect(r.error?.code).toBe('unknown');
  });

  it('pm25 missing from payload yields null on the reading', async () => {
    const noPm25 = {
      ...okBody,
      data: { ...okBody.data, iaqi: { pm10: { v: 18 } } },
    };
    vi.mocked(fetch).mockResolvedValueOnce(jsonResponse(noPm25));
    const r = await fetchAqi(40.7, -74);
    expect(r.data?.pm25).toBeNull();
    expect(r.data?.pm10).toBe(18);
  });
});

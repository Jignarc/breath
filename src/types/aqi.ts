/**
 * aqi.ts — Shared types for AQI readings, locations, geocode results,
 * and client returns. `AqiResult`, `LocationResult`, and `GeocodeReturn`
 * are discriminated unions: consumers must check `error` before reading
 * `data`. No runtime code lives here.
 */

export type Band =
  | 'good'
  | 'moderate'
  | 'sensitive'
  | 'unhealthy'
  | 'very_unhealthy'
  | 'hazardous';

export interface AqiReading {
  value: number;
  pm25: number | null;
  pm10: number | null;
  stationName: string;
  timestamp: string;
  lat: number;
  lng: number;
}

export type AqiErrorCode =
  | 'no_station'
  | 'network'
  | 'invalid_input'
  | 'config'
  | 'unknown';

export interface AqiError {
  code: AqiErrorCode;
  message: string;
}

export type AqiResult =
  | { data: AqiReading; error?: undefined }
  | { data?: undefined; error: AqiError };

export type LocationSource = 'gps' | 'ip' | 'manual';

export type LocationErrorCode = 'denied' | 'unavailable' | 'timeout';

export interface LocationError {
  code: LocationErrorCode;
  message: string;
}

export interface LocationCoords {
  lat: number;
  lng: number;
  source: LocationSource;
  label?: string;
}

export type LocationResult =
  | { data: LocationCoords; error?: undefined }
  | { data?: undefined; error: LocationError };

export interface GeocodeResult {
  lat: number;
  lng: number;
  displayName: string;
}

export type GeocodeErrorCode = 'not_found' | 'network';

export interface GeocodeError {
  code: GeocodeErrorCode;
  message: string;
}

export type GeocodeReturn =
  | { data: GeocodeResult; error?: undefined }
  | { data?: undefined; error: GeocodeError };

export type GeocodeSearchResult = GeocodeResult;

export type GeocodeSearchReturn =
  | { data: GeocodeSearchResult[]; error?: undefined }
  | { data?: undefined; error: { code: 'network'; message: string } };

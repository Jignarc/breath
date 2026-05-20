/**
 * lifespan.ts — convert PM2.5 to "minutes nibbled or gifted today".
 *
 * Math grounded in the Air Quality Life Index (AQLI) by the Energy Policy
 * Institute at the University of Chicago: sustained exposure to 1 µg/m³
 * of PM2.5 above the WHO guideline (5 µg/m³ annual) shortens life
 * expectancy by roughly 0.098 years.
 *
 * Per-day translation (assuming 80-year lifespan baseline):
 *   0.098 years × 365.25 days × 24 × 60 minutes / (80 × 365.25 days)
 *   ≈ 1.76 minutes per day per µg/m³ above baseline.
 *
 * Sources:
 *   - https://aqli.epic.uchicago.edu/
 *   - WHO Global Air Quality Guidelines (2021)
 */

// WHO 2021 annual guideline for fine particulate matter. Below this,
// the AQLI model gives no life-expectancy penalty.
export const WHO_PM25_GUIDELINE = 5;

// See derivation in the file-header citation. Do not change without
// also updating that comment and the related test expectations.
export const MINUTES_PER_PM25_UNIT = 1.76;

/**
 * Minutes "nibbled" off life expectancy by today's PM2.5 exposure.
 * Returns 0 if PM2.5 is at or below the WHO guideline, or non-finite.
 *
 * @param pm25 - PM2.5 concentration in µg/m³
 * @returns Whole minutes nibbled, clamped at 0
 * @example
 *   minutesNibbled(25); // 35
 */
export function minutesNibbled(pm25: number): number {
  if (!Number.isFinite(pm25)) return 0;
  const delta = pm25 - WHO_PM25_GUIDELINE;
  if (delta <= 0) return 0;
  return Math.round(delta * MINUTES_PER_PM25_UNIT);
}

/**
 * Minutes "gifted" by today's PM2.5 being below the WHO guideline.
 * Returns 0 if PM2.5 is at or above the guideline, or non-finite.
 *
 * @param pm25 - PM2.5 concentration in µg/m³
 * @returns Whole minutes gifted, clamped at 0
 * @example
 *   minutesGifted(2); // 5
 */
export function minutesGifted(pm25: number): number {
  if (!Number.isFinite(pm25)) return 0;
  const delta = WHO_PM25_GUIDELINE - pm25;
  if (delta <= 0) return 0;
  return Math.round(delta * MINUTES_PER_PM25_UNIT);
}

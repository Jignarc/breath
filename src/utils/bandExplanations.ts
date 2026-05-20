/**
 * bandExplanations.ts — One short, voice-compliant sentence per AQI band
 * explaining what the band means in plain language. Consumed by AqiCard's
 * tap-to-reveal back face. Numbers stay grounded in EPA categories;
 * tone follows docs/voice.md (no scary words, no stacked numerics).
 */
import type { Band } from '../types/aqi';

export const BAND_EXPLANATIONS: Record<Band, string> = {
  good:
    'AQI under 50 means the air is roughly as clean as the WHO would wish for. Open the windows. Tell the plants.',
  moderate:
    'AQI 51–100 means a little something is in the air — light haze, distant smoke, ordinary city dust. Your lungs barely notice.',
  sensitive:
    'AQI 101–150 means about 60 µg/m³ of fine particles — small enough to slip past your nose, large enough to matter. Most lungs handle it fine; sensitive ones take it easier.',
  unhealthy:
    'AQI 151–200 means the air is doing real work on lungs. Indoor air is your friend; outdoor activity is best kept short.',
  very_unhealthy:
    'AQI 201–300 means the air is heavy with particles. Everyone notices; sensitive folks should especially stay inside.',
  hazardous:
    'AQI above 300 means the air is unusual and worth respecting. Indoor day, mask if you must wander, plants will understand if you forget them.',
};

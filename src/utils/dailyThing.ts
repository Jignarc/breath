/**
 * dailyThing.ts — Pick one daily air observation, stable per date.
 * Pool of 40 short, voice-compliant sentences spanning factual, playful,
 * wondering, and historical/cultural moods. Pure: same local date → same
 * line. Hashing pattern mirrors src/utils/copy.ts (FNV-1a 32-bit).
 */

export const DAILY_THINGS: readonly string[] = [
  "the human nose was the original air filter — it's still pretty good.",
  'PM2.5 means particles 2.5 micrometers wide — about 30 times smaller than a hair.',
  'trees in a leafy neighborhood breathe in roughly 22 kg of particulates a year.',
  "you take about 22,000 breaths a day. most of them, you don't notice.",
  'indoor air is usually 2 to 5 times more polluted than outdoor air. open a window sometimes.',
  "the word 'inspiration' originally meant breathing in. literally and otherwise.",
  "mosses are nature's air monitors — they're so sensitive they vanish from polluted cities.",
  "your lungs have roughly 300 million tiny air sacs. unfolded, they'd cover a tennis court.",
  "the first air-quality monitoring network was built in 1952 after London's Great Smog.",
  'a single tree can remove up to 22 kg of CO₂ from the air per year.',
  'you exhale about 500 ml of water vapor every day. you can see it on cold mornings.',
  "the smell of rain is called petrichor — it's actually bacteria releasing geosmin.",
  'wind from the sea is usually cleaner. islands have it nice.',
  "the planet's atmosphere is 78% nitrogen. the oxygen is just guest-starring.",
  'AQI scales were invented in the US in 1968. before that, you just guessed.',
  "houseplants barely affect air quality. they're for the soul, not the lungs.",
  'the inside of your nose has tiny hairs called cilia. they filter ~20 liters of air per minute.',
  'the cleanest air on Earth is over the Southern Ocean. nobody lives there.',
  "monsoon rains scrub the air. the day after rain is usually the year's clearest.",
  'your lungs replace their entire surface lining every 2 to 3 weeks.',
  "an air molecule moves at about 500 m/s. you're being gently bombarded right now.",
  "the term 'breath of fresh air' is from 1843. people have always known.",
  "Diwali week in Delhi often shows AQI above 999. the scale wasn't designed for that.",
  'your sense of smell can detect about a trillion different scents. probably more.',
  "yawning isn't actually about oxygen. it might be about cooling the brain.",
  'PM2.5 lingers in the air for days. PM10 settles in hours.',
  'the lungs are the only internal organ exposed to the outside world.',
  'Iceland is the cleanest country to breathe in. so is Finland. take your pick.',
  'before fossil fuels, the air was so clear you could see stars from London.',
  'humpback whales hold their breath for 30 minutes. you can manage 1 if you try.',
  'the air over the Himalayas, at altitude, has 50% less oxygen than at sea level.',
  'cigarette smoke contains over 7,000 chemicals. about 70 of them are particularly unhappy.',
  'wildfire smoke can travel across continents. California smoke has reached New York.',
  'the Earth recycles all of its atmosphere through life roughly every 10,000 years.',
  "a cubic centimeter of air has about 25 billion billion molecules. you're full of them.",
  'your breathing slows during sleep — to about 12–20 breaths per minute.',
  'carbon monoxide is quietly remarkable: it binds to your blood 200x more eagerly than oxygen.',
  'the longest recorded breath-hold is 24 minutes. the breather was Aleix Segura.',
  'incense and candles add tiny amounts of PM2.5 to indoor air. small, but real.',
  'every breath you take has at least one molecule from a breath Marcus Aurelius took.',
] as const;

// FNV-1a 32-bit string hash. Tiny, dependency-free. Same pattern as copy.ts.
const FNV_OFFSET_BASIS = 2166136261;
const FNV_PRIME = 16777619;

function fnv1a(str: string): number {
  let h = FNV_OFFSET_BASIS;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, FNV_PRIME);
  }
  return h >>> 0;
}

function localDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Pick one daily thing, stable for the calling local day.
 *
 * @param date - Optional Date; defaults to now. Local-time YYYY-MM-DD is used.
 * @returns A user-facing string from DAILY_THINGS
 * @example
 *   getDailyThing();  // "your lungs replace their entire surface lining every 2 to 3 weeks."
 */
export function getDailyThing(date: Date = new Date()): string {
  const key = `daily-thing-${localDateKey(date)}`;
  const index = fnv1a(key) % DAILY_THINGS.length;
  return DAILY_THINGS[index] as string;
}

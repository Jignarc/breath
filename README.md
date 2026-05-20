# Breath

*a gentle look at your air*

![Breath — the AQI card and nibble counter](./public/screenshot.png)

**Live at:** <deploy URL coming soon>

## What it does

Breath shows your local Air Quality Index and softly translates it into
"minutes nibbled off your day" — a small daily reminder that air quality
compounds, quietly. The number isn't dramatic. It's a nudge. The lifespan
math is grounded in the University of Chicago's
[Air Quality Life Index](https://aqli.epic.uchicago.edu/) research:
roughly 1.76 minutes per day per µg/m³ of PM2.5 above the WHO guideline.

No alarms. No dashboards. Just a quiet number and a kind word.

## Stack

| Layer | Choice |
|---|---|
| Framework | React 18 + Vite + TypeScript (strict) |
| Styling | Tailwind CSS v3 |
| Data | WAQI air-quality API via a Vercel serverless proxy |
| Geocoding | OpenStreetMap Nominatim (city autocomplete) |
| Hosting | Vercel |

Target bundle size: under 150 KB gzipped (currently ~55 KB).

## Setup

```bash
git clone https://github.com/jignagit/breath.git
cd breath
npm install
cp .env.example .env.local       # paste your WAQI token in here
npm run dev
```

Get a WAQI token from [aqicn.org/data-platform/token](https://aqicn.org/data-platform/token/) —
it's free and takes a minute.

## The science

The "minutes nibbled" math comes from the
[Air Quality Life Index](https://aqli.epic.uchicago.edu/) at the
Energy Policy Institute, University of Chicago. Their finding: sustained
exposure to PM2.5 above the WHO guideline of 5 µg/m³ reduces life
expectancy by roughly 0.098 years per µg/m³. Converted to a per-day rate
against an 80-year baseline, that's about 1.76 minutes per day per µg/m³ —
the constant that drives the counter. The full derivation lives as a
comment above the constants in
[`src/utils/lifespan.ts`](./src/utils/lifespan.ts).

## Voice

The copy is deliberately gentle, sometimes a little silly, never alarmist.
The voice guide at [`docs/voice.md`](./docs/voice.md) lists the words we
use ("nibbled," "tucked," "wandered") and the ones we avoid ("dangerous,"
"toxic," "deadly"). A kind grandmother should be able to read every
string aloud without flinching.

## Contributing

See [`CONTRIBUTING.md`](./CONTRIBUTING.md) for code-quality rules and the
ticket workflow in [`docs/tickets/`](./docs/tickets/).

## How this was built

The implementation was a back-and-forth with
[Claude Code](https://claude.com/claude-code) — Anthropic's AI coding
assistant — following the ticket workflow in
[`docs/tickets/`](./docs/tickets/). Each ticket is a self-contained spec;
each change was reviewed, accepted, and is owned by the author.

## License

[MIT](./LICENSE) © 2026 Jigna Patel.

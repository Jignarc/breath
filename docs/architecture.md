# Architecture

A single-page React app. No router. No backend beyond one Vercel function
that hides the WAQI API token from the browser.

---

## File layout

```
breath/
├── api/
│   └── aqi.ts                     # Vercel serverless proxy to WAQI
├── docs/
│   ├── architecture.md            # This file
│   ├── voice.md                   # Copy/tone reference
│   └── tickets/                   # T0.1, T0.2, ... — one per work unit
├── public/
│   ├── favicon.svg
│   └── og-image.png
├── src/
│   ├── components/
│   │   ├── Layout.tsx             # Page shell, header, footer
│   │   ├── AqiCard.tsx            # The big-number hero
│   │   ├── NibbleMeter.tsx        # Animated minutes counter
│   │   ├── MoodLine.tsx           # Rotating whimsical copy
│   │   ├── TipChip.tsx            # One actionable suggestion
│   │   ├── LocationPill.tsx       # Editable location chip
│   │   └── StatusBoundary.tsx     # Error / loading / denied states
│   ├── hooks/
│   │   ├── useLocation.ts         # Wraps locationClient with state
│   │   └── useAqi.ts              # Wraps aqiClient with state + cache
│   ├── services/
│   │   ├── aqiClient.ts           # fetch from /api/aqi, return typed result
│   │   └── locationClient.ts      # GPS → IP fallback
│   ├── utils/
│   │   ├── lifespan.ts            # minutesNibbled / minutesGifted math
│   │   ├── lifespan.test.ts
│   │   ├── aqiCategories.ts       # band, label, color, advice
│   │   ├── aqiCategories.test.ts
│   │   └── copy.ts                # Mood lines per band, date-seeded
│   ├── types/
│   │   └── aqi.ts                 # AqiReading, AqiError, Band, etc.
│   ├── App.tsx                    # Composition root
│   ├── main.tsx                   # Vite entry point
│   └── index.css                  # Tailwind directives + design tokens
├── .claude/
│   └── settings.json              # Per-project Claude Code permissions
├── .env.example                   # WAQI_TOKEN=
├── .gitignore
├── CLAUDE.md                      # Auto-loaded context for Claude Code
├── CONTRIBUTING.md                # Code quality rules
├── README.md
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.json
├── vite.config.ts
└── vitest.config.ts
```

---

## Responsibility map

| Layer | May do | May NOT do |
|---|---|---|
| `services/` | Make HTTP requests, parse responses, return `{data, error}` | Hold React state, render JSX |
| `hooks/` | Wrap services with React state (loading, error, data), cache | Render JSX |
| `utils/` | Pure functions, math, formatting | Make network calls, use hooks |
| `components/` | Render JSX, accept props, call hooks | Make `fetch()` calls directly |
| `api/` | Serverless HTTP handlers | Run on the browser |

---

## Data flow

```
useLocation() ───► coords ───► useAqi(coords) ───► reading
                                                    │
                          ┌─────────────────────────┤
                          ▼                         ▼
                   minutesNibbled()           getCategory()
                   minutesGifted()                  │
                          │                         │
                          ▼                         ▼
                   <NibbleMeter/>           <AqiCard/>, <MoodLine/>,
                                            <TipChip/>
```

`App.tsx` composes these; nothing else does.

---

## Caching strategy

- `useAqi` caches results in memory keyed by `lat:lng` rounded to 3 decimals
  for 10 minutes.
- No `localStorage` in v1. (Streaks are explicitly out of scope.)
- The Vercel function can rely on Vercel's default edge caching with a short
  TTL if rate limits become an issue (not v1 concern).

---

## Error model

Every async function returns one of:

```ts
{ data: T;    error?: undefined }
{ data?: undefined; error: AqiError | LocationError }
```

Never throws. Never returns `null` to indicate failure. The discriminated
union makes consumers handle both branches explicitly.

---

## Build & deploy

- `npm run build` → static assets in `dist/`
- `api/*.ts` → deployed as Vercel functions automatically
- Vercel auto-deploys on every push to `main`
- Environment variable `WAQI_TOKEN` set in Vercel project settings

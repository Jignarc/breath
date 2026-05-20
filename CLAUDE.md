# CLAUDE.md — Project Context for Claude Code

> This file is read automatically at the start of every Claude Code session.
> Keep it lean. Link to longer docs rather than duplicating them here.

---

## What we're building

**Breath** — a single-page web app that shows local Air Quality Index (AQI) and
playfully translates it into "minutes nibbled off your day" using the
University of Chicago Air Quality Life Index (AQLI) research. The tone is
**gentle and whimsical** — never alarming, never preachy.

One-line vision: *"the air outside your window just nibbled 17 minutes off
your life — but here's how to nibble back."*

---

## Voice — non-negotiable

Read `docs/voice.md` in full before writing any user-facing copy. Quick rules:

- **Use:** nibbled, borrowed, tickled, whispered, sipped, gifted, wandered,
  lingered, hugged, tucked
- **Never use:** killed, died, shaved years, lost, dangerous, toxic, deadly,
  harmful, urgent
- Copy is short, warm, slightly poetic. Think watercolor, not warning label.

---

## Tech stack

| Layer | Choice |
|---|---|
| Framework | React 18 + Vite + TypeScript (strict mode) |
| Styling | Tailwind CSS v3 |
| State | React hooks; add Zustand only if a hook becomes unwieldy |
| Testing | Vitest |
| AQI data | WAQI API (`api.waqi.info`) via a serverless proxy |
| Geolocation | `navigator.geolocation` → `ipapi.co` fallback |
| Hosting | Vercel (free tier) |

Target bundle size: **under 150 KB gzipped**.

---

## Architecture

```
src/
  components/    UI components, presentational only
  hooks/         Stateful wrappers (useLocation, useAqi)
  services/      External API clients (aqiClient, locationClient)
  utils/         Pure functions (lifespan math, AQI categories, copy)
  types/         Shared TypeScript types
api/             Vercel serverless functions (WAQI proxy)
docs/
  tickets/       One markdown file per work unit
  voice.md       Copy/tone reference
  architecture.md  Full file layout + responsibilities
```

Full breakdown in `docs/architecture.md`.

---

## Code quality — every ticket must satisfy these

1. **TS strict mode.** No `any`. Use `unknown` and narrow.
2. **File-header comment.** Every file starts with 2–4 lines explaining what
   it does and what it doesn't do.
3. **JSDoc on every exported function.** Include `@param`, `@returns`, and
   one example.
4. **No magic numbers.** Named constants with a source comment when relevant.
5. **Error states are first-class.** Async functions return `{ data, error }`
   shapes — they never throw.
6. **Components are presentational.** Data comes from hooks; no `fetch()`
   inside a `<div>`.
7. **One test per util.** Vitest. The lifespan math and AQI bucketing are
   where bugs hide — test them.
8. **Conventional commits.** `feat:`, `fix:`, `chore:`, `docs:`, `test:`,
   `refactor:`.

---

## Workflow for every ticket

1. Read `docs/tickets/T{N}.{M}.md` in full.
2. **Use Plan mode.** Produce a plan for the human to approve before any
   file changes.
3. Implement the ticket. Touch only the files listed.
4. Verify acceptance criteria one by one.
5. Run `npm run lint && npm test && npm run build` — all must pass.
6. Don't commit anything for now.
<!-- 6. Commit with a conventional message referencing the ticket ID
   (e.g. `feat(T2.1): add lifespan math utility with tests`). -->

---

## Commands

```bash
npm run dev      # Local dev server
npm run build    # Production build
npm run preview  # Preview production build locally
npm run lint     # ESLint
npm test         # Vitest
```

---

## Rules of restraint

- **Do not add dependencies** without flagging it in the response. We are
  trying to stay tiny.
- **Do not add a router.** This is a single page.
- **Do not add a backend** beyond the one Vercel function that proxies WAQI.
- **Do not skip the voice guide** when writing user-facing strings.
- **Do not invent new tickets.** If a ticket needs splitting, propose it and
  wait for confirmation before implementing.

---

## Citation requirement

The lifespan math is based on real research. The constant
`MINUTES_PER_PM25_UNIT = 1.76` derives from the University of Chicago Air
Quality Life Index (AQLI). Wherever it appears, include a comment citing
the source. Do not change the constant without updating the citation.

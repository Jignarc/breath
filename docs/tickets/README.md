# Ticket Index

One markdown file per work unit. Execute in order. Each ticket is sized to
take 15–45 minutes for an LLM in Claude Code.

## Phase 0 — Skeleton (~1 hr)

- [T0.1 — Initialize the project](./T0.1-initialize-project.md)
- [T0.2 — Layout shell](./T0.2-layout-shell.md)
- [T0.3 — First deploy to Vercel](./T0.3-first-deploy.md)

🎯 **End of phase:** A live URL exists. The page says "Breath" in a serif.

## Phase 1 — Location + AQI (~2 hrs)

- [T1.1 — WAQI serverless proxy](./T1.1-waqi-proxy.md)
- [T1.2 — Types and AQI client](./T1.2-aqi-client.md)
- [T1.3 — Location client](./T1.3-location-client.md)
- [T1.4 — useLocation hook](./T1.4-use-location-hook.md)
- [T1.5 — useAqi hook](./T1.5-use-aqi-hook.md)
- [T1.6 — Raw render](./T1.6-raw-render.md)

🎯 **End of phase:** The deployed URL shows your real local AQI.

## Phase 2 — The nibble math (~1 hr)

- [T2.1 — Lifespan math utility with tests](./T2.1-lifespan-math.md)
- [T2.2 — NibbleMeter component](./T2.2-nibble-meter.md)

🎯 **End of phase:** The page shows minutes nibbled, animated, with the
real AQLI-derived math.

## Phase 3 — Vibe pass (~2.5 hrs)

- [T3.1 — AQI categories utility](./T3.1-aqi-categories.md)
- [T3.2 — Copy utility (mood lines)](./T3.2-copy-util.md)
- [T3.3 — AqiCard (the hero)](./T3.3-aqi-card.md)
- [T3.4 — MoodLine and TipChip](./T3.4-mood-line-tip-chip.md)
- [T3.5 — LocationPill (editable)](./T3.5-location-pill.md)
- [T3.6 — Compose the final App layout](./T3.6-compose-app.md)

🎯 **End of phase:** The app looks and feels finished.

## Phase 4 — Edge cases (~1 hr)

- [T4.1 — StatusBoundary](./T4.1-status-boundary.md)
- [T4.2 — Loading skeletons](./T4.2-loading-skeletons.md)

🎯 **End of phase:** Every failure path is on-brand and recoverable.

## Phase 5 — Polish + deploy (~45 min)

- [T5.1 — OG meta tags and favicon](./T5.1-meta-favicon.md)
- [T5.2 — Final README and license](./T5.2-readme-license.md)

🎯 **End of phase:** v1 is shareable.

## Phase 6 — v2 (only after v1 has been live for a week)

- [T6.1 — Time-of-day animation](./T6.1-sky-clock.md)
- [T6.2 — City-vs-city comparison](./T6.2-city-comparison.md)

---

## How to use this with Claude Code

1. Open VS Code in the project root. Confirm the Claude Code panel sees
   `CLAUDE.md`.
2. Switch to **Plan mode**.
3. Paste:
   > Read `docs/tickets/T0.1-initialize-project.md`. Execute it.
4. Review the plan Claude produces. Approve or refine.
5. Watch inline diffs. Accept.
6. Run `npm run lint && npm test && npm run build`.
7. Commit with the message from the ticket.
8. Push. Wait for Vercel to redeploy. Smoke test.
9. Next ticket.

After Phase 1, you can switch to **acceptEdits mode** for smaller tickets
(Phase 3 components especially) and reserve Plan mode for anything that
touches multiple files.

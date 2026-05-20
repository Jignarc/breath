# Contributing

Whether you're a human or an LLM, these rules keep Breath small and readable.

---

## Non-negotiables

1. **TypeScript strict mode.** No `any`. Use `unknown` and narrow with
   type guards or `instanceof`.

2. **Every file begins with a header comment** of 2–4 lines:
   ```ts
   /**
    * NibbleMeter — animated readout of minutes nibbled or gifted today.
    * Stateless: takes pm25 prop, computes via utils/lifespan.
    * Does NOT fetch data. Does NOT know about AQI bands.
    */
   ```

3. **Every exported function has JSDoc:**
   ```ts
   /**
    * Compute minutes "nibbled" off life expectancy from today's PM2.5.
    * Based on AQLI: ~1.76 minutes/day per µg/m³ above the WHO guideline.
    *
    * @param pm25 - PM2.5 concentration in µg/m³
    * @returns Whole minutes nibbled (clamped to 0)
    * @example
    *   minutesNibbled(25); // → 35
    */
   export function minutesNibbled(pm25: number): number { ... }
   ```

4. **No magic numbers.** Extract to a named constant. Add a source comment
   for anything derived from research:
   ```ts
   // From University of Chicago AQLI: 1 µg/m³ of sustained PM2.5
   // above the WHO guideline (5 µg/m³) costs ~0.098 years of life.
   // Per day: 0.098 * 365 * 24 * 60 / (80 * 365) ≈ 1.76 minutes.
   const MINUTES_PER_PM25_UNIT = 1.76;
   ```

5. **Async functions return discriminated results, never throw:**
   ```ts
   type Result<T, E> = { data: T; error?: undefined }
                     | { data?: undefined; error: E };
   ```

6. **Components are presentational.** No `fetch()` inside JSX. No effects
   that hit the network from a component. Network → service → hook → prop.

7. **One test file per util.** Vitest. Cover boundaries and clamping.

8. **No new dependencies without flagging.** The bundle stays small.

9. **Conventional commits:** `feat:`, `fix:`, `chore:`, `docs:`, `test:`,
   `refactor:`, `style:`. Reference the ticket ID when applicable:
   `feat(T2.1): add lifespan math utility with tests`.

---

## Voice (for any string a user sees)

Read `docs/voice.md` before writing user-facing copy. The five-second test:
*Would a kind grandmother read this aloud without flinching?*

---

## Ticket workflow

For each ticket in `docs/tickets/`:

1. Read the ticket file in full.
2. Use **Plan mode** in Claude Code.
3. Implement only the files listed under "Files."
4. Verify each acceptance criterion explicitly.
5. Run `npm run lint && npm test && npm run build`.
6. Commit with a conventional message including the ticket ID.

---

## PR checklist (if you open a PR)

- [ ] Types pass (`tsc --noEmit`)
- [ ] Lint passes (`npm run lint`)
- [ ] Tests pass (`npm test`)
- [ ] All new files have header comments
- [ ] All exported functions have JSDoc
- [ ] No `any` introduced
- [ ] User-facing strings follow `docs/voice.md`
- [ ] Screenshot attached if UI changed

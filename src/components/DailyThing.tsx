/**
 * DailyThing.tsx — One quiet italic line about air, changing daily.
 * Renders above the footer as a gentle "p.s." to the page. Pure: takes
 * no props, calls getDailyThing(). Above the line, a tiny 16-px separator.
 */
import { getDailyThing } from '../utils/dailyThing';

/**
 * Renders the day's small thing — separator + italic muted sentence.
 *
 * @returns A centered column with a 16-px separator and one italic line
 * @example
 *   <Layout>...<DailyThing /></Layout>
 */
export default function DailyThing(): JSX.Element {
  return (
    <div className="my-8 flex flex-col items-center gap-3">
      <div
        aria-hidden="true"
        className="h-px w-4 opacity-30"
        style={{ backgroundColor: 'var(--color-muted)' }}
      />
      <p
        className="text-center font-serif text-sm italic"
        style={{ color: 'var(--color-muted)' }}
      >
        {getDailyThing()}
      </p>
    </div>
  );
}

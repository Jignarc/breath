/**
 * Layout.tsx — Page shell: header, tagline, and children slot.
 * Pure presentation. Does NOT fetch data, hold state, or know about AQI.
 * Every feature component renders as a child of <Layout />.
 */
import type { ReactNode } from 'react';
import AirParticles from './AirParticles';
import DailyThing from './DailyThing';

/**
 * Renders the calm, on-brand page frame for the Breath app.
 *
 * @param props - Component props
 * @param props.children - The page content rendered below the header
 * @returns The full-page layout shell
 * @example
 *   <Layout><AqiCard reading={reading} /></Layout>
 */
export default function Layout({ children }: { children: ReactNode }): JSX.Element {
  return (
    <div className="page-warmth relative min-h-screen bg-cream-50 text-ink">
      <AirParticles />
      <main className="relative z-10 mx-auto flex max-w-md flex-col gap-6 px-6 py-16">
        <header className="flex flex-col gap-1">
          <h1 className="font-serif text-4xl">Breath</h1>
          <p className="text-sm italic text-muted">a gentle look at your air</p>
        </header>

        <section>{children}</section>

        <DailyThing />
      </main>
    </div>
  );
}

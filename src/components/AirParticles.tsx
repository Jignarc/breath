/**
 * AirParticles.tsx — A field of 18 drifting motes behind the page in
 * two depth tiers (9 foreground 8 px, 9 background 4 px). Each particle's
 * left/duration/delay is randomized once on mount; the CSS animation
 * drives the rise + sway. Reduced-motion: particles stay docked below
 * the viewport (the animation media query doesn't bind).
 */
import { useMemo } from 'react';

const PARTICLE_COUNT = 18;
const FORE_COUNT = 9;
const MIN_DURATION_S = 20;
const MAX_DURATION_S = 35;
// Negative animation-delay up to one full cycle phase-shifts each
// particle's starting point so the field isn't "everything together".
const MAX_DELAY_S = MAX_DURATION_S;

type Tier = 'fore' | 'back';

interface Particle {
  id: number;
  left: number;
  duration: number;
  delay: number;
  tier: Tier;
}

/**
 * Renders a fixed, pointer-events-none layer of randomized drifting dots
 * in two size/opacity tiers for cheap depth perception.
 *
 * @returns The particle layer element
 * @example
 *   <div>
 *     <AirParticles />
 *     <main className="relative z-10">...</main>
 *   </div>
 */
export default function AirParticles(): JSX.Element {
  const particles = useMemo<Particle[]>(
    () =>
      Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        duration:
          MIN_DURATION_S + Math.random() * (MAX_DURATION_S - MIN_DURATION_S),
        delay: -Math.random() * MAX_DELAY_S,
        tier: i < FORE_COUNT ? 'fore' : 'back',
      })),
    [],
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {particles.map((p) => {
        const size = p.tier === 'fore' ? 'h-2 w-2' : 'h-1 w-1';
        const fill =
          p.tier === 'fore' ? 'bg-stone-400/[0.35]' : 'bg-stone-400/[0.2]';
        return (
          <div
            key={p.id}
            className={`air-particle absolute rounded-full ${size} ${fill}`}
            style={{
              left: `${p.left}%`,
              bottom: '-10px',
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
            }}
          />
        );
      })}
    </div>
  );
}

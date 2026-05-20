/**
 * TipChip.tsx — Frosted pill containing a one-line tip for the band.
 * Center-aligned. The inline SVG is an open-window glyph (4 panes) —
 * thematic to the "open a window — the air wants to come in" copy. The
 * leaf glyph is reserved for gift days per docs/voice.md, so we avoid it
 * here even though the ticket offered leaf-or-window as a choice.
 */

interface TipChipProps {
  advice: string;
}

/**
 * Render the band's advice as a small rounded pill with a leading icon.
 *
 * @param props - Component props
 * @param props.advice - The one-line advice from getCategory(...).advice
 * @returns A centered pill element
 * @example
 *   <TipChip advice="Open a window — the air wants to come in." />
 */
export default function TipChip({ advice }: TipChipProps): JSX.Element {
  return (
    <div className="flex justify-center">
      <span className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white/60 px-4 py-2 text-sm">
        <svg
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.25}
          aria-hidden="true"
        >
          <rect x="1.5" y="1.5" width="9" height="9" rx="0.5" />
          <line x1="6" y1="1.5" x2="6" y2="10.5" />
          <line x1="1.5" y1="6" x2="10.5" y2="6" />
        </svg>
        {advice}
      </span>
    </div>
  );
}

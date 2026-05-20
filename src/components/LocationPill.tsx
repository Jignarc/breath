/**
 * LocationPill.tsx — Pill chip showing the current location.
 * Click expands into an inline city input with a debounced autocomplete
 * dropdown (up to 5 Nominatim matches). Enter selects the highlighted
 * result (or the first one); Esc / Tab close the dropdown. "use my
 * location" returns to GPS. Keyboard-accessible combobox.
 *
 * Note: uses an inline SVG pin instead of the 📍 emoji because
 * docs/voice.md reserves emoji to the gift-day leaf only.
 */
import { useEffect, useRef, useState } from 'react';
import { geocode, geocodeSearch } from '../services/geocodeClient';
import type { GeocodeSearchResult } from '../types/aqi';

const DEBOUNCE_MS = 300;
const MIN_QUERY_LEN = 3;
const MAX_RESULTS = 5;
const BLUR_CLOSE_MS = 150;

interface LocationPillProps {
  currentLabel: string;
  onSelectCoords: (lat: number, lng: number, label: string) => void;
  onUseMyLocation: () => void;
  initiallyExpanded?: boolean;
}

function PinIcon(): JSX.Element {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      aria-hidden="true"
    >
      <path d="M6 10.5 C 6 10.5, 9.5 7.5, 9.5 5 C 9.5 3, 8 1.5, 6 1.5 C 4 1.5, 2.5 3, 2.5 5 C 2.5 7.5, 6 10.5, 6 10.5 Z" />
      <circle cx="6" cy="5" r="1.25" />
    </svg>
  );
}

/**
 * Click-to-edit location chip with a debounced autocomplete dropdown.
 *
 * @param props - Component props
 * @param props.currentLabel - Display name shown when the pill is collapsed
 * @param props.onSelectCoords - Called with (lat, lng, shortLabel) on selection
 * @param props.onUseMyLocation - Called when the user clicks "use my location"
 * @returns The pill (collapsed) or the input + dropdown (expanded)
 * @example
 *   <LocationPill currentLabel="Brooklyn"
 *     onSelectCoords={setManualCoords} onUseMyLocation={refresh} />
 */
export default function LocationPill({
  currentLabel,
  onSelectCoords,
  onUseMyLocation,
  initiallyExpanded = false,
}: LocationPillProps): JSX.Element {
  const [expanded, setExpanded] = useState(initiallyExpanded);
  const [value, setValue] = useState('');
  const [looking, setLooking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<GeocodeSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchedOnce, setSearchedOnce] = useState(false);
  const [highlight, setHighlight] = useState<number | null>(null);
  const [dropdownVisible, setDropdownVisible] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (expanded) {
      inputRef.current?.focus();
      setDropdownVisible(true);
    }
  }, [expanded]);

  useEffect(() => {
    if (initiallyExpanded) setExpanded(true);
  }, [initiallyExpanded]);

  useEffect(() => {
    if (!expanded || value.length < MIN_QUERY_LEN) {
      setResults([]);
      setSearchedOnce(false);
      setHighlight(null);
      return;
    }
    let cancelled = false;
    const id = setTimeout(async () => {
      setSearching(true);
      const r = await geocodeSearch(value, MAX_RESULTS);
      if (cancelled) return;
      setSearching(false);
      setSearchedOnce(true);
      if (r.error) {
        setError(r.error.message);
        setResults([]);
      } else {
        setError(null);
        setResults(r.data.slice(0, MAX_RESULTS));
        setHighlight(null);
      }
    }, DEBOUNCE_MS);
    return () => {
      cancelled = true;
      clearTimeout(id);
    };
  }, [value, expanded]);

  function close(): void {
    setExpanded(false);
    setValue('');
    setLooking(false);
    setError(null);
    setResults([]);
    setSearching(false);
    setSearchedOnce(false);
    setHighlight(null);
    setDropdownVisible(false);
  }

  function selectResult(r: GeocodeSearchResult): void {
    const short = r.displayName.split(',')[0]?.trim() ?? '';
    onSelectCoords(r.lat, r.lng, short || r.displayName);
    close();
  }

  async function handleSubmit(e: React.FormEvent): Promise<void> {
    e.preventDefault();
    if (results.length > 0) {
      const idx = highlight ?? 0;
      const r = results[idx];
      if (r) {
        selectResult(r);
        return;
      }
    }
    // Fallback: no results yet — geocode the raw query.
    const q = value.trim();
    if (!q) return;
    setLooking(true);
    setError(null);
    const r = await geocode(q);
    setLooking(false);
    if (r.error) {
      setError(r.error.message);
      return;
    }
    const short = r.data.displayName.split(',')[0]?.trim() ?? q;
    onSelectCoords(r.data.lat, r.data.lng, short);
    close();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>): void {
    if (e.key === 'Escape') {
      close();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (results.length === 0) return;
      setHighlight((h) => (h === null ? 0 : Math.min(h + 1, results.length - 1)));
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (results.length === 0) return;
      setHighlight((h) => (h === null ? 0 : Math.max(h - 1, 0)));
      return;
    }
    if (e.key === 'Tab') {
      setDropdownVisible(false);
    }
  }

  if (!expanded) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setExpanded(true);
        }}
        className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white/60 px-3 py-1 text-sm text-stone-700 hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-400"
      >
        <PinIcon />
        <span>{currentLabel}</span>
      </button>
    );
  }

  const showDropdown = dropdownVisible && value.length >= MIN_QUERY_LEN;
  const activeId =
    highlight !== null && results[highlight] ? `city-opt-${highlight}` : undefined;

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-2">
      <div className="flex items-center gap-2">
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={showDropdown}
          aria-controls="city-listbox"
          aria-activedescendant={activeId}
          aria-autocomplete="list"
          aria-label="type a city"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setDropdownVisible(true)}
          onBlur={() => setTimeout(() => setDropdownVisible(false), BLUR_CLOSE_MS)}
          disabled={looking}
          placeholder="type a city — Tokyo, Lisbon, anywhere"
          className="flex-1 rounded-full border border-stone-300 bg-white/60 px-3 py-1 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 disabled:opacity-60"
        />
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onUseMyLocation();
            close();
          }}
          className="text-xs underline opacity-60 hover:opacity-100"
        >
          use my location
        </button>
      </div>

      {showDropdown && (
        <ul
          id="city-listbox"
          role="listbox"
          aria-label="city suggestions"
          className="rounded-2xl border border-stone-300 bg-white/90 py-1 text-sm shadow-sm"
        >
          {searching && <li className="px-3 py-1 text-xs opacity-60">looking…</li>}
          {!searching && searchedOnce && results.length === 0 && (
            <li
              className="px-3 py-1 text-xs"
              style={{ color: 'var(--color-muted)' }}
            >
              no city by that name — try another?
            </li>
          )}
          {results.map((r, i) => {
            const id = `city-opt-${i}`;
            return (
              <li
                id={id}
                key={`${r.lat},${r.lng},${i}`}
                role="option"
                aria-selected={i === highlight}
                onMouseDown={(e) => {
                  e.preventDefault();
                  selectResult(r);
                }}
                onMouseEnter={() => setHighlight(i)}
                className={`cursor-pointer px-3 py-1 ${
                  i === highlight ? 'bg-stone-100' : ''
                }`}
              >
                {r.displayName}
              </li>
            );
          })}
        </ul>
      )}

      {looking && <p className="text-xs opacity-60">looking…</p>}
      {error && (
        <p
          className="text-xs"
          style={{ color: 'var(--color-muted)' }}
          aria-live="polite"
        >
          {error}
        </p>
      )}
    </form>
  );
}

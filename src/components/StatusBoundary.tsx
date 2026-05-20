/**
 * StatusBoundary.tsx — Single decision point for the failure paths.
 * In priority order:
 *   1. Location denied → friendly denial + the LocationPicker slot.
 *   2. Other location error → "map went quiet" + picker + retry.
 *   3. AQI no_station → "nearest station is shy" + picker.
 *   4. AQI network → "took a coffee break" + retry.
 *   5. Any other AQI error (unknown/invalid_input/config) → use
 *      aqiError.message + retry. Prevents the children path from
 *      rendering a permanently-loading skeleton.
 *   6. Otherwise → render {children}.
 * Pure presentation. The picker is passed in via slot prop so this
 * component doesn't need to know LocationPill's API.
 */
import type { CSSProperties, ReactNode } from 'react';
import type { AqiStatus } from '../hooks/useAqi';
import type { LocationStatus } from '../hooks/useLocation';
import type { AqiError, LocationError } from '../types/aqi';

interface StatusBoundaryProps {
  locationStatus: LocationStatus;
  locationError: LocationError | null;
  aqiStatus: AqiStatus;
  aqiError: AqiError | null;
  onRetry: () => void;
  locationPicker: ReactNode;
  children: ReactNode;
}

const MUTED: CSSProperties = { color: 'var(--color-muted)' };

function RetryButton({ onRetry }: { onRetry: () => void }): JSX.Element {
  return (
    <button
      type="button"
      onClick={onRetry}
      style={MUTED}
      className="self-center text-sm underline-offset-2 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-current"
    >
      try again
    </button>
  );
}

function Failure({ message, slot }: { message: string; slot: ReactNode }): JSX.Element {
  return (
    <div className="flex flex-col items-center gap-6">
      {slot}
      <p className="text-center" style={MUTED}>
        {message}
      </p>
    </div>
  );
}

/**
 * Render the appropriate failure UI or pass through to children.
 *
 * @param props - StatusBoundary props
 * @returns Failure UI for cases 1–4, otherwise the children
 * @example
 *   <StatusBoundary {...statusProps} locationPicker={<LocationPill … />}>
 *     {happyPath}
 *   </StatusBoundary>
 */
export default function StatusBoundary({
  locationStatus,
  locationError,
  aqiStatus,
  aqiError,
  onRetry,
  locationPicker,
  children,
}: StatusBoundaryProps): JSX.Element {
  if (locationStatus === 'error' && locationError?.code === 'denied') {
    return (
      <Failure
        slot={locationPicker}
        message="We couldn't find you, but you can tell us where to look."
      />
    );
  }

  if (locationStatus === 'error') {
    return (
      <div className="flex flex-col items-center gap-6">
        {locationPicker}
        <p className="text-center" style={MUTED}>
          The map went quiet. Want to type a city?
        </p>
        <RetryButton onRetry={onRetry} />
      </div>
    );
  }

  if (aqiStatus === 'error' && aqiError?.code === 'no_station') {
    return (
      <Failure
        slot={locationPicker}
        message="The nearest air station is shy today. Try a bigger town?"
      />
    );
  }

  if (aqiStatus === 'error' && aqiError?.code === 'network') {
    return (
      <div className="flex flex-col items-center gap-6">
        <p className="text-center" style={MUTED}>
          The air took a coffee break. We&apos;ll try again in a moment.
        </p>
        <RetryButton onRetry={onRetry} />
      </div>
    );
  }

  // Catch-all for any other aqi error code (unknown, invalid_input, config).
  // Without this, the boundary would fall through to children and AqiCard
  // would show its loading skeleton forever with no recovery affordance.
  if (aqiStatus === 'error' && aqiError) {
    return (
      <div className="flex flex-col items-center gap-6">
        <p className="text-center" style={MUTED}>
          {aqiError.message}
        </p>
        <RetryButton onRetry={onRetry} />
      </div>
    );
  }

  return <>{children}</>;
}

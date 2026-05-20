/**
 * App.tsx — Composition root. Resolves location + AQI, builds the
 * happy-path tree, and hands everything to StatusBoundary which routes
 * either to the appropriate failure UI or to the happy path.
 */
import { useCallback } from 'react';
import AqiCard from './components/AqiCard';
import Layout from './components/Layout';
import LocationPill from './components/LocationPill';
import MoodLine from './components/MoodLine';
import NibbleMeter from './components/NibbleMeter';
import StatusBoundary from './components/StatusBoundary';
import TipChip from './components/TipChip';
import { useAqi } from './hooks/useAqi';
import { useLocation } from './hooks/useLocation';
import { getCategory } from './utils/aqiCategories';

function deriveLabel(
  stationName: string | undefined,
  manualLabel: string | undefined,
): string {
  const stationShort = stationName?.split(',')[0]?.trim() ?? '';
  return stationShort || manualLabel || 'your area';
}

export default function App(): JSX.Element {
  const {
    coords,
    status: locStatus,
    error: locError,
    refresh,
    setManualCoords,
  } = useLocation();
  const {
    reading,
    status: aqiStatus,
    error: aqiError,
    refresh: aqiRefresh,
  } = useAqi(coords);
  const category = reading ? getCategory(reading.value) : null;
  const currentLabel = deriveLabel(reading?.stationName, coords?.label);
  const aqiLoading = aqiStatus !== 'ready' || !reading;
  const locationInError = locStatus === 'error';

  // Retry the layer that actually errored, so a user who typed "Tokyo" and
  // hit an AQI error doesn't get silently switched back to GPS.
  const onRetry = useCallback(() => {
    if (aqiError) {
      aqiRefresh();
    } else {
      refresh();
    }
  }, [aqiError, aqiRefresh, refresh]);

  // Location resolving: minimal page, no pill / boundary yet.
  if (locStatus === 'idle' || locStatus === 'loading') {
    return (
      <Layout>
        <p className="text-center" style={{ color: 'var(--color-muted)' }}>
          looking up your sky…
        </p>
      </Layout>
    );
  }

  const pill = (
    <div className="flex justify-center">
      <LocationPill
        currentLabel={currentLabel}
        onSelectCoords={setManualCoords}
        onUseMyLocation={refresh}
        initiallyExpanded={locationInError}
      />
    </div>
  );

  return (
    <Layout>
      <StatusBoundary
        locationStatus={locStatus}
        locationError={locError ?? null}
        aqiStatus={aqiStatus}
        aqiError={aqiError ?? null}
        onRetry={onRetry}
        locationPicker={pill}
      >
        <div className="space-y-6">
          {pill}
          <AqiCard reading={reading} loading={aqiLoading} />
          <NibbleMeter pm25={reading?.pm25 ?? null} loading={aqiLoading} />
          {reading && <MoodLine band={category?.band ?? null} />}
          {category && <TipChip advice={category.advice} />}
        </div>
      </StatusBoundary>
    </Layout>
  );
}

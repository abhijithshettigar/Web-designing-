import { useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  InfoWindow,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { MapPin, ExternalLink } from 'lucide-react';
import { COMPANY } from '../data/aqvornData';

interface ResolvedPlace {
  lat: number;
  lng: number;
  name: string;
  address: string;
}

const SEARCH_QUERY = 'Bailuru, Karnataka, India';
const FALLBACK_MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SEARCH_QUERY)}`;

function InnerAqvornMap({ isDark }: { isDark: boolean }) {
  const placesLib = useMapsLibrary('places');
  const [place, setPlace] = useState<ResolvedPlace | null>(null);
  const [infoOpen, setInfoOpen] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const lastFetchedKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef<{ key: string; promise: Promise<void> } | null>(null);

  useEffect(() => {
    if (!placesLib) return;
    if (lastFetchedKeyRef.current === SEARCH_QUERY) return;

    let cancelled = false;

    const runLookup = async () => {
      try {
        const res = await placesLib.Place.searchByText({
          textQuery: SEARCH_QUERY,
          fields: ['location', 'displayName', 'formattedAddress'],
          maxResultCount: 1,
        });
        if (cancelled) return;
        lastFetchedKeyRef.current = SEARCH_QUERY;
        const first = res.places?.[0];
        const loc = first?.location;
        if (loc) {
          setPlace({
            lat: loc.lat(),
            lng: loc.lng(),
            name: first.displayName || 'AQVORN — Bailuru',
            address: first.formattedAddress || SEARCH_QUERY,
          });
        } else {
          setErrorMsg('Location details are currently unavailable.');
        }
      } catch (err) {
        if (cancelled) return;
        lastFetchedKeyRef.current = SEARCH_QUERY;
        const text = String(err);
        if (text.includes('RESOURCE_EXHAUSTED') || text.includes('429')) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setErrorMsg('Unable to load map coordinates right now.');
      }
    };

    if (!inFlightRef.current || inFlightRef.current.key !== SEARCH_QUERY) {
      inFlightRef.current = { key: SEARCH_QUERY, promise: runLookup() };
    }

    return () => {
      cancelled = true;
    };
  }, [placesLib]);

  if (errorMsg) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-slate-100 dark:bg-[#071020]">
        <MapPin className="w-8 h-8 text-cyan-500 mb-3" />
        <p className="text-sm font-medium text-slate-900 dark:text-white mb-1">{COMPANY.location}</p>
        <p className="text-xs text-slate-600 dark:text-slate-400 mb-4">{errorMsg}</p>
        <a
          href={FALLBACK_MAPS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-600 dark:text-cyan-400 hover:underline"
        >
          Open in Google Maps
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    );
  }

  if (!place) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-100 dark:bg-[#071020] text-sm text-slate-600 dark:text-slate-400">
        Loading map for {COMPANY.location}...
      </div>
    );
  }

  return (
    <GoogleMap
      defaultCenter={{ lat: place.lat, lng: place.lng }}
      defaultZoom={11}
      mapId="DEMO_MAP_ID"
      colorScheme={isDark ? 'DARK' : 'LIGHT'}
      gestureHandling="cooperative"
      disableDefaultUI={false}
      internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
      className="w-full h-full"
    >
      <AdvancedMarker
        position={{ lat: place.lat, lng: place.lng }}
        onClick={() => setInfoOpen(true)}
        title="AQVORN — Bailuru, Karnataka, India"
      />
      {infoOpen && (
        <InfoWindow
          position={{ lat: place.lat, lng: place.lng }}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="p-1 text-slate-900 max-w-[200px]">
            <p className="font-semibold text-sm leading-tight">AQVORN</p>
            <p className="text-xs text-slate-600 mt-0.5">{place.address}</p>
            <a
              href={FALLBACK_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 hover:underline mt-1.5"
            >
              Directions
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </InfoWindow>
      )}
    </GoogleMap>
  );
}

export function LocationMap({ isDark, quotaExceeded }: { isDark: boolean; quotaExceeded: boolean }) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  if (!apiKey || quotaExceeded) {
    return (
      <div className="w-full h-[260px] rounded-xl border border-slate-200 dark:border-cyan-400/20 bg-slate-100 dark:bg-[#071020] flex flex-col items-center justify-center p-6 text-center">
        <MapPin className="w-9 h-9 text-sky-600 dark:text-cyan-400 mb-3" />
        <p className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          {COMPANY.location}
        </p>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 mb-4 max-w-xs">
          Technology &amp; electronics innovation base.
        </p>
        <a
          href={FALLBACK_MAPS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-sky-600/30 dark:border-cyan-400/35 text-sky-700 dark:text-cyan-300 hover:bg-sky-600/10 dark:hover:bg-cyan-400/10 transition-colors"
        >
          View on Google Maps
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    );
  }

  return (
    <div className="w-full h-[260px] rounded-xl overflow-hidden border border-slate-200 dark:border-cyan-400/20">
      <APIProvider apiKey={apiKey} language="en" region="IN">
        <InnerAqvornMap isDark={isDark} />
      </APIProvider>
    </div>
  );
}

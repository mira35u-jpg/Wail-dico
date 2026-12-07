import {
  APILoadingStatus,
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin, Navigation } from 'lucide-react';
import { useCallback, useState } from 'react';
import { useSiteData } from '../context/SiteDataContext';
import { getLocationLabel } from '../data/portfolioData';
import { type Language, UI_COPY } from '../i18n/translations';

interface WorkshopMapProps {
  lang: Language;
}

const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim() ?? '';

function MapFallback({ lang }: WorkshopMapProps) {
  const { contact } = useSiteData();
  const t = UI_COPY[lang].contact;
  const locationLabel = getLocationLabel(lang);

  return (
    <div className="flex h-full w-full flex-col items-center justify-center bg-[#0B0B0F] px-6 py-10 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/15 text-amber-400">
        <MapPin className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="mt-4 font-display text-lg font-bold text-white">
        {contact.brandName} — {locationLabel}
      </h3>
      <p className="mt-1.5 max-w-md text-sm text-zinc-400">{t.mapErrorTitle}</p>
      <p dir="ltr" className="mt-2 font-mono-nums text-xs font-medium text-zinc-500">
        {contact.locationCoords.lat.toFixed(6)}, {contact.locationCoords.lng.toFixed(6)}
      </p>
      <a
        href={contact.mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-red-500"
      >
        <Navigation className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{t.mapFallbackBtn}</span>
        <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      </a>
    </div>
  );
}

function WorkshopMapCanvas({ lang }: WorkshopMapProps) {
  const { contact } = useSiteData();
  const status = useApiLoadingStatus();
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoWindowOpen, setInfoWindowOpen] = useState(true);
  const t = UI_COPY[lang].contact;
  const locationLabel = getLocationLabel(lang);

  const handleMarkerClick = useCallback(() => {
    setInfoWindowOpen((prev) => !prev);
  }, []);

  const handleCloseInfoWindow = useCallback(() => {
    setInfoWindowOpen(false);
  }, []);

  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) {
    return <MapFallback lang={lang} />;
  }

  return (
    <div className="relative h-full w-full">
      {status !== APILoadingStatus.LOADED && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#0B0B0F]/85 text-sm font-semibold text-zinc-300">
          {t.mapLoading}
        </div>
      )}

      <GoogleMap
        mapId="DEMO_MAP_ID"
        defaultCenter={contact.locationCoords}
        defaultZoom={15}
        gestureHandling="cooperative"
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        className="h-full w-full"
      >
        <AdvancedMarker
          ref={markerRef}
          position={contact.locationCoords}
          clickable
          onClick={handleMarkerClick}
          title={`${contact.brandName} — ${locationLabel}`}
        >
          <Pin
            background="#DC2626"
            borderColor="#991B1B"
            glyphColor="#FFFFFF"
            scale={1.15}
          />
        </AdvancedMarker>

        {infoWindowOpen && marker && (
          <InfoWindow
            anchor={marker}
            maxWidth={270}
            onCloseClick={handleCloseInfoWindow}
          >
            <div
              dir={lang === 'ar' ? 'rtl' : 'ltr'}
              className="p-1 text-slate-900"
            >
              <p className="font-display text-sm font-extrabold text-slate-950">
                {contact.brandName}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-red-600">
                {locationLabel}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                {t.mapInfoDesc}
              </p>
              <a
                href={contact.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold text-red-600 hover:text-red-700"
              >
                <Navigation className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t.mapDirectionsBtn}</span>
                <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </InfoWindow>
        )}
      </GoogleMap>
    </div>
  );
}

export function WorkshopMap({ lang }: WorkshopMapProps) {
  const { contact } = useSiteData();
  const t = UI_COPY[lang].contact;
  const locationLabel = getLocationLabel(lang);

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#101015]">
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 bg-[#101015] px-5 py-5 sm:flex-row sm:items-center sm:px-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-400">
            <MapPin className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-lg font-extrabold text-white sm:text-xl">
              {t.mapTitle}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-zinc-400">
              {t.mapSubtitle}
            </p>
          </div>
        </div>

        <a
          href={contact.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-bold text-white whitespace-nowrap transition-colors hover:bg-red-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
        >
          <Navigation className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t.mapDirectionsBtn}</span>
          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </a>
      </div>

      <div
        aria-label={`${contact.brandName} — ${locationLabel}`}
        className="h-[360px] w-full bg-[#0B0B0F] sm:h-[420px]"
      >
        {MAPS_API_KEY ? (
          <APIProvider
            apiKey={MAPS_API_KEY}
            libraries={['marker']}
            language={lang}
            region="DZ"
          >
            <WorkshopMapCanvas lang={lang} />
          </APIProvider>
        ) : (
          <MapFallback lang={lang} />
        )}
      </div>
    </div>
  );
}

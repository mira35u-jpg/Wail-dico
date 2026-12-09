import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  BUILTIN_CATEGORY_COUNTS,
  BUILTIN_TOTAL_WORKS,
  CONTACT_INFO,
  HOME_PREVIEW_RECORDS,
  loadSiteCatalog,
  type PortfolioCategory,
  type PortfolioItem,
  type PortfolioVideo,
  type RawPortfolioRecord,
  type RawPortfolioVideoRecord,
} from '../data/portfolioData';
import type { Language } from '../i18n/translations';

export type ContactSettings = typeof CONTACT_INFO;

export interface CustomPortfolioEntry {
  id: string;
  brandLabel: string;
  category: PortfolioCategory;
  shelvesCount: number;
  maxLoadKg: number;
  shapeStyle: 'arch' | 'custom-bottle' | 'classic' | 'stepped';
  accentColor: string;
  imageSrc: string;
  createdAt: string;
  titleAr: string;
  titleFr: string;
  titleEn: string;
  dimensions: string;
  material: string;
  summaryAr: string;
  summaryFr: string;
  summaryEn: string;
}

export interface CustomVideoEntry {
  id: string;
  videoSrc: string;
  posterSrc?: string;
  createdAt: string;
  titleAr: string;
  titleFr: string;
  titleEn: string;
  categoryLabelAr: string;
  categoryLabelFr: string;
  categoryLabelEn: string;
  summaryAr: string;
  summaryFr: string;
  summaryEn: string;
}

export interface ContactOverrides {
  brandName?: string;
  phoneDisplay?: string;
  phoneHref?: string;
  whatsappRaw?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  tiktokUrl?: string;
  mapsUrl?: string;
  addressFr?: string;
  addressAr?: string;
  addressEn?: string;
}

export interface SiteStatePayload {
  customPortfolio: CustomPortfolioEntry[];
  hiddenPortfolioIds: string[];
  customVideos: CustomVideoEntry[];
  hiddenVideoIds: string[];
  contactOverrides: ContactOverrides;
}

interface SiteDataContextValue {
  contact: ContactSettings;
  contactOverrides: ContactOverrides;
  rawPortfolio: RawPortfolioRecord[];
  rawBuiltinPortfolio: RawPortfolioRecord[];
  rawVideos: RawPortfolioVideoRecord[];
  rawBuiltinVideos: RawPortfolioVideoRecord[];
  catalogLoaded: boolean;
  totalWorksCount: number;
  categoryCounts: Record<PortfolioCategory, number>;
  ensureCatalogLoaded: () => Promise<void>;
  getLocalizedPortfolio: (lang: Language) => PortfolioItem[];
  getLocalizedVideos: (lang: Language) => PortfolioVideo[];
  buildWhatsappUrl: (lang: Language, customMessage?: string) => string;
  refreshSiteState: () => Promise<void>;
  trackWhatsappClick: () => void;
}

const SiteDataContext = createContext<SiteDataContextValue | null>(null);

const CATEGORY_LABELS: Record<PortfolioCategory, Record<Language, string>> = {
  food: {
    ar: 'مواد غذائية وسناكس',
    fr: 'Alimentation & Snacks',
    en: 'Food & Snacks',
  },
  perfumes: {
    ar: 'عطور ومنظفات وتجميل',
    fr: 'Parfums & Détergents',
    en: 'Perfumes & Care',
  },
  pharma: {
    ar: 'صيدليات وشبه صيدليات',
    fr: 'Pharmacie & Parapharmacie',
    en: 'Pharmacy & Health',
  },
  automotive: {
    ar: 'زيوت وقطع السيارات',
    fr: 'Auto & Lubrifiants',
    en: 'Automotive & Oils',
  },
  facades: {
    ar: 'واجهات محلات وديكور 3D',
    fr: 'Façades & Décor 3D',
    en: 'Facades & 3D Decor',
  },
  exhibitions: {
    ar: 'أجنحة معارض وفعاليات',
    fr: 'Foires & Expositions',
    en: 'Trade Show Booths',
  },
};

function sanitizeExternalUrl(val: string | undefined, fallback: string): string {
  if (!val) return fallback;
  try {
    const u = new URL(val);
    return u.protocol === 'https:' || u.protocol === 'http:' ? val : fallback;
  } catch {
    return fallback;
  }
}

function sanitizePhoneHref(val: string | undefined, fallback: string): string {
  if (!val) return fallback;
  return /^tel:[+\d]+$/.test(val) ? val : fallback;
}

function sanitizeMediaPath(val: string | undefined): string {
  if (!val || typeof val !== 'string') return '';
  const trimmed = val.trim();
  if (trimmed.includes('..') || trimmed.startsWith('//')) return '';
  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('/assets/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') {
      return trimmed;
    }
  } catch {
    // Ignore invalid URL
  }
  return '';
}

function toRawPortfolioRecord(entry: CustomPortfolioEntry): RawPortfolioRecord {
  return {
    id: entry.id,
    brandLabel: entry.brandLabel,
    category: entry.category,
    shelvesCount: entry.shelvesCount,
    maxLoadKg: entry.maxLoadKg,
    shapeStyle: entry.shapeStyle,
    accentColor: entry.accentColor,
    imageSrc: sanitizeMediaPath(entry.imageSrc),
    locales: {
      ar: {
        title: entry.titleAr,
        categoryLabel: CATEGORY_LABELS[entry.category].ar,
        summary: entry.summaryAr,
        dimensions: entry.dimensions,
        material: entry.material,
        highlights: ['تصميم مخصص عبر لوحة الإدارة', 'طباعة UV وقص CNC احترافي'],
      },
      fr: {
        title: entry.titleFr,
        categoryLabel: CATEGORY_LABELS[entry.category].fr,
        summary: entry.summaryFr,
        dimensions: entry.dimensions,
        material: entry.material,
        highlights: ['Modèle ajouté en atelier', 'Découpe CNC & impression UV HD'],
      },
      en: {
        title: entry.titleEn,
        categoryLabel: CATEGORY_LABELS[entry.category].en,
        summary: entry.summaryEn,
        dimensions: entry.dimensions,
        material: entry.material,
        highlights: ['Custom atelier build', 'CNC routed & UV printed'],
      },
    },
  };
}

function toRawVideoRecord(entry: CustomVideoEntry): RawPortfolioVideoRecord {
  const safePoster = sanitizeMediaPath(entry.posterSrc);
  return {
    id: entry.id,
    videoSrc: sanitizeMediaPath(entry.videoSrc),
    posterSrc: safePoster || undefined,
    locales: {
      ar: {
        title: entry.titleAr,
        categoryLabel: entry.categoryLabelAr,
        summary: entry.summaryAr,
        highlights: ['مقطع مضاف مباشرة من ورشة WAIL DICO'],
      },
      fr: {
        title: entry.titleFr,
        categoryLabel: entry.categoryLabelFr,
        summary: entry.summaryFr,
        highlights: ['Vidéo publiée par l’atelier WAIL DICO'],
      },
      en: {
        title: entry.titleEn,
        categoryLabel: entry.categoryLabelEn,
        summary: entry.summaryEn,
        highlights: ['Video uploaded directly from WAIL DICO workshop'],
      },
    },
  };
}

const EMPTY_SITE_STATE: SiteStatePayload = {
  customPortfolio: [],
  hiddenPortfolioIds: [],
  customVideos: [],
  hiddenVideoIds: [],
  contactOverrides: {},
};

export function SiteDataProvider({ children }: { children: ReactNode }) {
  const [siteState, setSiteState] = useState<SiteStatePayload>(EMPTY_SITE_STATE);
  const [builtinCatalog, setBuiltinCatalog] = useState<{
    portfolio: RawPortfolioRecord[];
    videos: RawPortfolioVideoRecord[];
    loaded: boolean;
  }>({
    portfolio: HOME_PREVIEW_RECORDS,
    videos: [],
    loaded: false,
  });

  const ensureCatalogLoaded = useCallback(async () => {
    if (builtinCatalog.loaded) return;
    try {
      const data = await loadSiteCatalog();
      setBuiltinCatalog({
        portfolio: data.portfolio,
        videos: data.videos,
        loaded: true,
      });
    } catch {
      // Keep HOME_PREVIEW_RECORDS fallback if async chunk fails
    }
  }, [builtinCatalog.loaded]);

  const refreshSiteState = useCallback(async () => {
    try {
      const res = await fetch('/api/site-state', { cache: 'no-store' });
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (!res.ok || !ct.includes('application/json')) return;
      const data = (await res.json()) as Partial<SiteStatePayload>;
      setSiteState({
        customPortfolio: Array.isArray(data.customPortfolio) ? data.customPortfolio : [],
        hiddenPortfolioIds: Array.isArray(data.hiddenPortfolioIds) ? data.hiddenPortfolioIds : [],
        customVideos: Array.isArray(data.customVideos) ? data.customVideos : [],
        hiddenVideoIds: Array.isArray(data.hiddenVideoIds) ? data.hiddenVideoIds : [],
        contactOverrides: data.contactOverrides ?? {},
      });
    } catch {
      // Keep built-in catalog fallback on transient errors
    }
  }, []);

  useEffect(() => {
    void refreshSiteState();
  }, [refreshSiteState]);

  const mergedContact = useMemo<ContactSettings>(() => {
    const ov = siteState.contactOverrides;
    return {
      ...CONTACT_INFO,
      brandName: ov.brandName || CONTACT_INFO.brandName,
      phoneDisplay: ov.phoneDisplay || CONTACT_INFO.phoneDisplay,
      phoneHref: sanitizePhoneHref(ov.phoneHref, CONTACT_INFO.phoneHref),
      whatsappRaw: (ov.whatsappRaw || CONTACT_INFO.whatsappRaw).replace(/\D/g, ''),
      whatsappDisplay: ov.phoneDisplay || CONTACT_INFO.whatsappDisplay,
      facebookUrl: sanitizeExternalUrl(ov.facebookUrl, CONTACT_INFO.facebookUrl),
      instagramUrl: sanitizeExternalUrl(ov.instagramUrl, CONTACT_INFO.instagramUrl),
      tiktokUrl: sanitizeExternalUrl(ov.tiktokUrl, CONTACT_INFO.tiktokUrl),
      mapsUrl: sanitizeExternalUrl(ov.mapsUrl, CONTACT_INFO.mapsUrl),
    };
  }, [siteState.contactOverrides]);

  const rawPortfolio = useMemo<RawPortfolioRecord[]>(() => {
    const hidden = new Set(siteState.hiddenPortfolioIds);
    const custom = siteState.customPortfolio.map(toRawPortfolioRecord);
    return [...custom, ...builtinCatalog.portfolio].filter((r) => !hidden.has(r.id));
  }, [siteState.customPortfolio, siteState.hiddenPortfolioIds, builtinCatalog.portfolio]);

  const rawVideos = useMemo<RawPortfolioVideoRecord[]>(() => {
    const hidden = new Set(siteState.hiddenVideoIds);
    const custom = siteState.customVideos.map(toRawVideoRecord);
    return [...custom, ...builtinCatalog.videos].filter((v) => !hidden.has(v.id));
  }, [siteState.customVideos, siteState.hiddenVideoIds, builtinCatalog.videos]);

  const categoryCounts = useMemo<Record<PortfolioCategory, number>>(() => {
    if (builtinCatalog.loaded) {
      return {
        food: rawPortfolio.filter((i) => i.category === 'food').length,
        perfumes: rawPortfolio.filter((i) => i.category === 'perfumes').length,
        pharma: rawPortfolio.filter((i) => i.category === 'pharma').length,
        automotive: rawPortfolio.filter((i) => i.category === 'automotive').length,
        facades: rawPortfolio.filter((i) => i.category === 'facades').length,
        exhibitions: rawPortfolio.filter((i) => i.category === 'exhibitions').length,
      };
    }
    const counts: Record<PortfolioCategory, number> = { ...BUILTIN_CATEGORY_COUNTS };
    for (const c of siteState.customPortfolio) {
      if (!siteState.hiddenPortfolioIds.includes(c.id)) {
        counts[c.category] = (counts[c.category] ?? 0) + 1;
      }
    }
    return counts;
  }, [
    builtinCatalog.loaded,
    rawPortfolio,
    siteState.customPortfolio,
    siteState.hiddenPortfolioIds,
  ]);

  const totalWorksCount = useMemo(() => {
    if (builtinCatalog.loaded) return rawPortfolio.length;
    const customVisible = siteState.customPortfolio.filter(
      (c) => !siteState.hiddenPortfolioIds.includes(c.id),
    ).length;
    return BUILTIN_TOTAL_WORKS + customVisible;
  }, [
    builtinCatalog.loaded,
    rawPortfolio.length,
    siteState.customPortfolio,
    siteState.hiddenPortfolioIds,
  ]);

  const getLocalizedPortfolio = useCallback(
    (lang: Language): PortfolioItem[] =>
      rawPortfolio.map((record) => ({
        id: record.id,
        brandLabel: record.brandLabel,
        category: record.category,
        shelvesCount: record.shelvesCount,
        maxLoadKg: record.maxLoadKg,
        shapeStyle: record.shapeStyle,
        accentColor: record.accentColor,
        imageSrc: record.imageSrc,
        ...(record.locales[lang] ?? record.locales.fr),
      })),
    [rawPortfolio],
  );

  const getLocalizedVideos = useCallback(
    (lang: Language): PortfolioVideo[] =>
      rawVideos.map((record) => ({
        id: record.id,
        videoSrc: record.videoSrc,
        posterSrc: record.posterSrc,
        ...(record.locales[lang] ?? record.locales.fr),
      })),
    [rawVideos],
  );

  const buildWhatsappUrl = useCallback(
    (lang: Language, customMessage?: string): string => {
      const defaults: Record<Language, string> = {
        fr: 'Bonjour WAIL DICO, je souhaite demander un devis pour un présentoir sur mesure.',
        ar: 'السلام عليكم WAIL DICO، أريد طلب عرض سعر لحامل عرض مخصص.',
        en: 'Hello WAIL DICO, I would like to request a quote for a custom display stand.',
      };
      const text = customMessage ?? defaults[lang];
      return `https://wa.me/${mergedContact.whatsappRaw}?text=${encodeURIComponent(text)}`;
    },
    [mergedContact.whatsappRaw],
  );

  const trackWhatsappClick = useCallback(() => {
    fetch('/api/analytics/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'whatsapp_click' }),
      keepalive: true,
    }).catch(() => {});
  }, []);

  return (
    <SiteDataContext.Provider
      value={{
        contact: mergedContact,
        contactOverrides: siteState.contactOverrides,
        rawPortfolio,
        rawBuiltinPortfolio: builtinCatalog.portfolio,
        rawVideos,
        rawBuiltinVideos: builtinCatalog.videos,
        catalogLoaded: builtinCatalog.loaded,
        totalWorksCount,
        categoryCounts,
        ensureCatalogLoaded,
        getLocalizedPortfolio,
        getLocalizedVideos,
        buildWhatsappUrl,
        refreshSiteState,
        trackWhatsappClick,
      }}
    >
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData(): SiteDataContextValue {
  const ctx = useContext(SiteDataContext);
  if (!ctx) {
    throw new Error('useSiteData must be used inside SiteDataProvider');
  }
  return ctx;
}

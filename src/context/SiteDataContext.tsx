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
  CONTACT_INFO,
  PORTFOLIO_RECORDS,
  PORTFOLIO_VIDEO_RECORDS,
  type PortfolioCategory,
  type PortfolioItem,
  type PortfolioVideo,
  type RawPortfolioRecord,
  type RawPortfolioVideoRecord,
} from '../data/portfolioData';
import type { Language } from '../i18n/translations';

export interface ContactOverrides {
  brandName?: string;
  whatsappDisplay?: string;
  whatsappRaw?: string;
  phoneDisplay?: string;
  phoneHref?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  instagramHandle?: string;
  tiktokUrl?: string;
  tiktokHandle?: string;
  mapsUrl?: string;
  locationCoords?: { lat: number; lng: number };
  locationLabels?: Partial<Record<Language, string>>;
  logoSrc?: string;
  heroSrc?: string;
}

export interface SiteOverrides {
  contact: ContactOverrides;
  hoursBody: Partial<Record<Language, string>>;
  hero: Partial<
    Record<Language, { kicker?: string; title?: string; subtitle?: string }>
  >;
  customItems: RawPortfolioRecord[];
  editedItems: Record<string, RawPortfolioRecord>;
  deletedItemIds: string[];
  customVideos: RawPortfolioVideoRecord[];
  deletedVideoIds: string[];
}

export type MergedContactInfo = typeof CONTACT_INFO;

interface SiteDataContextValue {
  overrides: SiteOverrides;
  contactInfo: MergedContactInfo;
  isLoaded: boolean;
  adminToken: string | null;
  adminEmail: string | null;
  setAdminSession: (token: string, email: string) => void;
  clearAdminSession: () => void;
  applyOverrides: (next: SiteOverrides) => void;
  refreshSiteData: () => Promise<void>;
  getLocationLabel: (lang: Language) => string;
  getWhatsappUrl: (lang: Language, customMessage?: string) => string;
  getPortfolioItems: (lang: Language) => PortfolioItem[];
  getPortfolioVideos: (lang: Language) => PortfolioVideo[];
  getRawPortfolioRecords: () => {
    active: (RawPortfolioRecord & { isCustom?: boolean; isEdited?: boolean })[];
    deleted: RawPortfolioRecord[];
  };
  getRawPortfolioVideos: () => {
    active: (RawPortfolioVideoRecord & { isCustom?: boolean })[];
    deleted: RawPortfolioVideoRecord[];
  };
}

const EMPTY_OVERRIDES: SiteOverrides = {
  contact: {},
  hoursBody: {},
  hero: {},
  customItems: [],
  editedItems: {},
  deletedItemIds: [],
  customVideos: [],
  deletedVideoIds: [],
};

const SiteDataContext = createContext<SiteDataContextValue | null>(null);

export function getCategoryDefaultLabel(
  category: PortfolioCategory,
  lang: Language,
): string {
  const labels: Record<Language, Record<PortfolioCategory, string>> = {
    fr: {
      food: 'Alimentation & Confiserie',
      perfumes: 'Parfums, Détergents & Soin',
      pharma: 'Pharmacie & Parapharmacie',
      automotive: 'Auto, Sprays & Lubrifiants',
      facades: 'Magasins, Façades & Mural 3D',
      exhibitions: 'Stands, Foires & Événements',
    },
    ar: {
      food: 'مواد غذائية وحلويات',
      perfumes: 'عطور ومنظفات وعناية',
      pharma: 'صيدليات وشبه صيدلية',
      automotive: 'السيارات، البخاخات والزيوت',
      facades: 'واجهات المحلات، المدارس والجداريات 3D',
      exhibitions: 'المعارض والفعاليات',
    },
    en: {
      food: 'Food & Confectionery',
      perfumes: 'Perfumes, Care & Detergents',
      pharma: 'Pharmacy & Parapharmacy',
      automotive: 'Auto, Sprays & Lubricants',
      facades: 'Storefronts, Academies & 3D Murals',
      exhibitions: 'Trade Shows & Event Booths',
    },
  };
  return labels[lang][category];
}

export function SiteDataProvider({ children }: { children: ReactNode }) {
  const [overrides, setOverrides] = useState<SiteOverrides>(EMPTY_OVERRIDES);
  const [isLoaded, setIsLoaded] = useState(false);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);

  const applyOverrides = useCallback((next: SiteOverrides) => {
    setOverrides({
      contact: next.contact ?? {},
      hoursBody: next.hoursBody ?? {},
      hero: next.hero ?? {},
      customItems: Array.isArray(next.customItems) ? next.customItems : [],
      editedItems: next.editedItems ?? {},
      deletedItemIds: Array.isArray(next.deletedItemIds)
        ? next.deletedItemIds
        : [],
      customVideos: Array.isArray(next.customVideos) ? next.customVideos : [],
      deletedVideoIds: Array.isArray(next.deletedVideoIds)
        ? next.deletedVideoIds
        : [],
    });
  }, []);

  const refreshSiteData = useCallback(async () => {
    try {
      const res = await fetch('/api/site-data');
      if (!res.ok) return;
      const data = (await res.json()) as { overrides?: SiteOverrides };
      if (data.overrides) {
        applyOverrides(data.overrides);
      }
    } catch {
      // Fall back cleanly to built-in defaults if server unreachable
    } finally {
      setIsLoaded(true);
    }
  }, [applyOverrides]);

  useEffect(() => {
    void refreshSiteData();
  }, [refreshSiteData]);

  const setAdminSession = useCallback((token: string, email: string) => {
    setAdminToken(token);
    setAdminEmail(email);
  }, []);

  const clearAdminSession = useCallback(() => {
    setAdminToken(null);
    setAdminEmail(null);
  }, []);

  const contactInfo = useMemo<MergedContactInfo>(() => {
    const c = overrides.contact;
    return {
      brandName: c.brandName || CONTACT_INFO.brandName,
      whatsappDisplay: c.whatsappDisplay || CONTACT_INFO.whatsappDisplay,
      whatsappRaw: c.whatsappRaw || CONTACT_INFO.whatsappRaw,
      phoneDisplay: c.phoneDisplay || CONTACT_INFO.phoneDisplay,
      phoneHref: c.phoneHref || CONTACT_INFO.phoneHref,
      facebookUrl: c.facebookUrl || CONTACT_INFO.facebookUrl,
      instagramUrl: c.instagramUrl || CONTACT_INFO.instagramUrl,
      instagramHandle: c.instagramHandle || CONTACT_INFO.instagramHandle,
      tiktokUrl: c.tiktokUrl || CONTACT_INFO.tiktokUrl,
      tiktokHandle: c.tiktokHandle || CONTACT_INFO.tiktokHandle,
      mapsUrl: c.mapsUrl || CONTACT_INFO.mapsUrl,
      locationCoords: c.locationCoords ?? CONTACT_INFO.locationCoords,
      logoSrc: c.logoSrc || CONTACT_INFO.logoSrc,
      heroSrc: c.heroSrc || CONTACT_INFO.heroSrc,
    };
  }, [overrides.contact]);

  const getLocationLabel = useCallback(
    (lang: Language): string => {
      const custom = overrides.contact.locationLabels?.[lang];
      if (custom) return custom;
      switch (lang) {
        case 'ar':
          return 'خرايسية، الجزائر العاصمة';
        case 'en':
          return 'Khraicia, Algiers';
        default:
          return 'Khraicia, Alger';
      }
    },
    [overrides.contact.locationLabels],
  );

  const getWhatsappUrl = useCallback(
    (lang: Language, customMessage?: string): string => {
      const messages: Record<Language, string> = {
        fr: 'Bonjour WAIL DICO, je souhaite demander un devis pour un présentoir sur mesure.',
        ar: 'السلام عليكم WAIL DICO، أريد طلب عرض سعر لحامل عرض مخصص.',
        en: 'Hello WAIL DICO, I would like to request a quote for a custom display stand.',
      };
      const text = customMessage ?? messages[lang];
      return `https://wa.me/${contactInfo.whatsappRaw}?text=${encodeURIComponent(text)}`;
    },
    [contactInfo.whatsappRaw],
  );

  const getRawPortfolioRecords = useCallback(() => {
    const deletedSet = new Set(overrides.deletedItemIds);
    const custom = overrides.customItems.map((record) => ({
      ...record,
      isCustom: true,
      isEdited: false,
    }));

    const builtInActive: (RawPortfolioRecord & {
      isCustom?: boolean;
      isEdited?: boolean;
    })[] = [];
    const builtInDeleted: RawPortfolioRecord[] = [];

    for (const record of PORTFOLIO_RECORDS) {
      if (deletedSet.has(record.id)) {
        builtInDeleted.push(overrides.editedItems[record.id] ?? record);
      } else {
        const edited = overrides.editedItems[record.id];
        builtInActive.push({
          ...(edited ?? record),
          isCustom: false,
          isEdited: Boolean(edited),
        });
      }
    }

    return {
      active: [...custom, ...builtInActive],
      deleted: builtInDeleted,
    };
  }, [overrides.customItems, overrides.deletedItemIds, overrides.editedItems]);

  const getPortfolioItems = useCallback(
    (lang: Language): PortfolioItem[] => {
      const { active } = getRawPortfolioRecords();
      return active.map((record) => ({
        id: record.id,
        brandLabel: record.brandLabel,
        category: record.category,
        shelvesCount: record.shelvesCount,
        maxLoadKg: record.maxLoadKg,
        shapeStyle: record.shapeStyle,
        accentColor: record.accentColor,
        imageSrc: record.imageSrc,
        ...record.locales[lang],
      }));
    },
    [getRawPortfolioRecords],
  );

  const getRawPortfolioVideos = useCallback(() => {
    const deletedSet = new Set(overrides.deletedVideoIds);
    const custom = overrides.customVideos.map((v) => ({ ...v, isCustom: true }));
    const activeBuiltIn = PORTFOLIO_VIDEO_RECORDS.filter(
      (v) => !deletedSet.has(v.id),
    ).map((v) => ({ ...v, isCustom: false }));
    const deletedBuiltIn = PORTFOLIO_VIDEO_RECORDS.filter((v) =>
      deletedSet.has(v.id),
    );
    return {
      active: [...custom, ...activeBuiltIn],
      deleted: deletedBuiltIn,
    };
  }, [overrides.customVideos, overrides.deletedVideoIds]);

  const getPortfolioVideos = useCallback(
    (lang: Language): PortfolioVideo[] => {
      const { active } = getRawPortfolioVideos();
      return active.map((record) => ({
        id: record.id,
        videoSrc: record.videoSrc,
        posterSrc: record.posterSrc,
        ...record.locales[lang],
      }));
    },
    [getRawPortfolioVideos],
  );

  const value: SiteDataContextValue = {
    overrides,
    contactInfo,
    isLoaded,
    adminToken,
    adminEmail,
    setAdminSession,
    clearAdminSession,
    applyOverrides,
    refreshSiteData,
    getLocationLabel,
    getWhatsappUrl,
    getPortfolioItems,
    getPortfolioVideos,
    getRawPortfolioRecords,
    getRawPortfolioVideos,
  };

  return (
    <SiteDataContext.Provider value={value}>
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

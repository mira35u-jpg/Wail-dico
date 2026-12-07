import { createContext, type ReactNode, useCallback, useContext } from 'react';
import {
  CONTACT_INFO,
  PORTFOLIO_RECORDS,
  PORTFOLIO_VIDEO_RECORDS,
  type PortfolioItem,
  type PortfolioVideo,
  type RawPortfolioRecord,
  type RawPortfolioVideoRecord,
} from '../data/portfolioData';
import type { Language } from '../i18n/translations';

export type ContactSettings = typeof CONTACT_INFO;

interface SiteDataContextValue {
  contact: ContactSettings;
  rawPortfolio: RawPortfolioRecord[];
  rawVideos: RawPortfolioVideoRecord[];
  getLocalizedPortfolio: (lang: Language) => PortfolioItem[];
  getLocalizedVideos: (lang: Language) => PortfolioVideo[];
  buildWhatsappUrl: (lang: Language, customMessage?: string) => string;
}

const SiteDataContext = createContext<SiteDataContextValue | null>(null);

export function SiteDataProvider({ children }: { children: ReactNode }) {
  const getLocalizedPortfolio = useCallback(
    (lang: Language): PortfolioItem[] =>
      PORTFOLIO_RECORDS.map((record) => ({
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
    [],
  );

  const getLocalizedVideos = useCallback(
    (lang: Language): PortfolioVideo[] =>
      PORTFOLIO_VIDEO_RECORDS.map((record) => ({
        id: record.id,
        videoSrc: record.videoSrc,
        posterSrc: record.posterSrc,
        ...(record.locales[lang] ?? record.locales.fr),
      })),
    [],
  );

  const buildWhatsappUrl = useCallback(
    (lang: Language, customMessage?: string): string => {
      const defaults: Record<Language, string> = {
        fr: 'Bonjour WAIL DICO, je souhaite demander un devis pour un présentoir sur mesure.',
        ar: 'السلام عليكم WAIL DICO، أريد طلب عرض سعر لحامل عرض مخصص.',
        en: 'Hello WAIL DICO, I would like to request a quote for a custom display stand.',
      };
      const text = customMessage ?? defaults[lang];
      return `https://wa.me/${CONTACT_INFO.whatsappRaw}?text=${encodeURIComponent(text)}`;
    },
    [],
  );

  return (
    <SiteDataContext.Provider
      value={{
        contact: CONTACT_INFO,
        rawPortfolio: PORTFOLIO_RECORDS,
        rawVideos: PORTFOLIO_VIDEO_RECORDS,
        getLocalizedPortfolio,
        getLocalizedVideos,
        buildWhatsappUrl,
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

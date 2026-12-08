import type { Language } from '../i18n/translations';
import {
  SITE_CONTACT,
  SITE_PORTFOLIO_RECORDS,
  SITE_VIDEO_RECORDS,
} from './siteCatalog';

export type PortfolioCategory =
  | 'food'
  | 'perfumes'
  | 'pharma'
  | 'automotive'
  | 'facades'
  | 'exhibitions';

export type StandShapeStyle = 'arch' | 'custom-bottle' | 'classic' | 'stepped';

export interface PortfolioLocaleContent {
  title: string;
  categoryLabel: string;
  summary: string;
  dimensions: string;
  material: string;
  highlights: string[];
}

export interface RawPortfolioRecord {
  id: string;
  brandLabel: string;
  category: PortfolioCategory;
  shelvesCount: number;
  maxLoadKg: number;
  shapeStyle: StandShapeStyle;
  accentColor: string;
  imageSrc?: string;
  locales: Record<Language, PortfolioLocaleContent>;
}

export interface PortfolioItem extends PortfolioLocaleContent {
  id: string;
  brandLabel: string;
  category: PortfolioCategory;
  shelvesCount: number;
  maxLoadKg: number;
  shapeStyle: StandShapeStyle;
  accentColor: string;
  imageSrc?: string;
}

export interface PortfolioVideoLocaleContent {
  title: string;
  categoryLabel: string;
  summary: string;
  highlights: string[];
}

export interface RawPortfolioVideoRecord {
  id: string;
  videoSrc: string;
  posterSrc?: string;
  locales: Record<Language, PortfolioVideoLocaleContent>;
}

export interface PortfolioVideo extends PortfolioVideoLocaleContent {
  id: string;
  videoSrc: string;
  posterSrc?: string;
}

export interface ContactInfo {
  brandName: string;
  whatsappDisplay: string;
  whatsappRaw: string;
  phoneDisplay: string;
  phoneHref: string;
  facebookUrl: string;
  instagramUrl: string;
  instagramHandle: string;
  tiktokUrl: string;
  tiktokHandle: string;
  mapsUrl: string;
  locationCoords: {
    lat: number;
    lng: number;
  };
  logoSrc: string;
  heroSrc: string;
}

export const CONTACT_INFO: ContactInfo = SITE_CONTACT;

export const PORTFOLIO_RECORDS: RawPortfolioRecord[] = SITE_PORTFOLIO_RECORDS;

export const PORTFOLIO_VIDEO_RECORDS: RawPortfolioVideoRecord[] = SITE_VIDEO_RECORDS;

export function getLocationLabel(lang: Language): string {
  switch (lang) {
    case 'ar':
      return 'بئر خادم، الجزائر العاصمة';
    case 'en':
      return 'Birkhadem, Algiers, Algeria';
    default:
      return 'Birkhadem, Alger, Algérie';
  }
}

export function getWhatsappUrl(lang: Language, customMessage?: string): string {
  const defaults: Record<Language, string> = {
    fr: 'Bonjour WAIL DICO, je souhaite demander un devis pour un présentoir sur mesure.',
    ar: 'السلام عليكم WAIL DICO، أريد طلب عرض سعر لحامل عرض مخصص.',
    en: 'Hello WAIL DICO, I would like to request a quote for a custom display stand.',
  };
  const text = customMessage ?? defaults[lang];
  return `https://wa.me/${CONTACT_INFO.whatsappRaw}?text=${encodeURIComponent(text)}`;
}

export function getPortfolioItems(lang: Language): PortfolioItem[] {
  return PORTFOLIO_RECORDS.map((record) => ({
    id: record.id,
    brandLabel: record.brandLabel,
    category: record.category,
    shelvesCount: record.shelvesCount,
    maxLoadKg: record.maxLoadKg,
    shapeStyle: record.shapeStyle,
    accentColor: record.accentColor,
    imageSrc: record.imageSrc,
    ...(record.locales[lang] ?? record.locales.fr),
  }));
}

export function getPortfolioVideos(lang: Language): PortfolioVideo[] {
  return PORTFOLIO_VIDEO_RECORDS.map((record) => ({
    id: record.id,
    videoSrc: record.videoSrc,
    posterSrc: record.posterSrc,
    ...(record.locales[lang] ?? record.locales.fr),
  }));
}

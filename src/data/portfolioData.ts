import type { Language } from '../i18n/translations';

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

export const CONTACT_INFO: ContactInfo = {
  brandName: 'WAIL DICO',
  whatsappDisplay: '0560 29 50 48',
  whatsappRaw: '213560295048',
  phoneDisplay: '0554 09 44 97',
  phoneHref: 'tel:+213554094497',
  facebookUrl: 'https://www.facebook.com/share/1EGC5KneL7/',
  instagramUrl: 'https://www.instagram.com/wa.il9509?hvrq=MTkwejdsZnJqNnI0cw==',
  instagramHandle: '@wa.il9509',
  tiktokUrl: 'https://www.tiktok.com/@wail_presentoire_16?_r=1&_t=ZS-9BgC0RCnvkr',
  tiktokHandle: '@wail_presentoire_16',
  mapsUrl: 'https://maps.app.goo.gl/ryRAynJPKfAAzJ687',
  locationCoords: {
    lat: 36.673223,
    lng: 2.975626,
  },
  logoSrc: '/assets/aistudio/1000062027_2__872c09fc.jpeg',
  heroSrc: '/src/assets/images/white_factory_mass_displays_1796649071116.webp',
};

export const BUILTIN_CATEGORY_COUNTS: Record<PortfolioCategory, number> = {
  food: 15,
  perfumes: 16,
  pharma: 7,
  automotive: 5,
  facades: 20,
  exhibitions: 13,
};

export const BUILTIN_TOTAL_WORKS = 76;

/**
 * Lightweight subset of representative catalog items so the landing page renders
 * immediately without statically bundling the full 1,300-line catalog file.
 */
export const HOME_PREVIEW_RECORDS: RawPortfolioRecord[] = [
  {
    id: 'boldx-mancare-showroom',
    brandLabel: 'BOLDX SHOWROOM LED',
    category: 'perfumes',
    shelvesCount: 5,
    maxLoadKg: 58,
    shapeStyle: 'stepped',
    accentColor: '#0F766E',
    imageSrc: '/assets/aistudio/Editing_shelf_image_for_showroom_3e876748_2K_ed65bcef.jpg',
    locales: {
      fr: {
        title: 'Présentoir showroom lumineux LED BOLDX Mancare 1974 (5 niveaux)',
        categoryLabel: 'Parfums, Détergents & Beauté',
        summary: 'Conception sur mesure, découpe CNC et impression UV HD réalisées dans l’atelier WAIL DICO pour BOLDX SHOWROOM LED.',
        dimensions: '62 × 44 × 192 cm',
        material: 'Forex PVC sculpté CNC + LED / Impression UV',
        highlights: ['Découpe CNC haute précision', 'Impression UV HD anti-rayures'],
      },
      ar: {
        title: 'حامل عرض Showroom مضيء LED لعلامة BOLDX Mancare 1974 (5 رفوف)',
        categoryLabel: 'عطور، منظفات وتجميل',
        summary: 'تصميم وقص CNC دقيق مع طباعة UV عالية الدقة في ورشة WAIL DICO لصالح علامة BOLDX SHOWROOM LED.',
        dimensions: '62 × 44 × 192 cm',
        material: 'فوركس مقصوص CNC + إضاءة LED وطباعة UV',
        highlights: ['قص CNC احترافي', 'طباعة UV مقاومة للرطوبة'],
      },
      en: {
        title: 'BOLDX Mancare 1974 LED-Illuminated Showroom Display (5 Tiers)',
        categoryLabel: 'Perfumes, Detergents & Beauty',
        summary: 'Custom structural engineering, CNC cutting and HD UV printing built in the WAIL DICO workshop for BOLDX SHOWROOM LED.',
        dimensions: '62 × 44 × 192 cm',
        material: 'CNC-sculpted Forex PVC + UV / LED',
        highlights: ['Precision CNC cutting', 'Scratch-resistant HD UV print'],
      },
    },
  },
  {
    id: 'fresh-wind-bottle',
    brandLabel: 'FRESH WIND',
    category: 'perfumes',
    shelvesCount: 5,
    maxLoadKg: 55,
    shapeStyle: 'custom-bottle',
    accentColor: '#1E293B',
    imageSrc: '/assets/aistudio/1795089848235_580ce9d4.jpg',
    locales: {
      fr: {
        title: 'Présentoir géant découpe flacon FRESH WIND Brume Textile',
        categoryLabel: 'Parfums, Détergents & Beauté',
        summary: 'Conception sur mesure, découpe CNC et impression UV HD réalisées dans l’atelier WAIL DICO pour FRESH WIND.',
        dimensions: '58 × 42 × 188 cm',
        material: 'Forex PVC sculpté CNC + LED / Impression UV',
        highlights: ['Découpe CNC haute précision', 'Impression UV HD anti-rayures'],
      },
      ar: {
        title: 'حامل عرض مقصوص على شكل قارورة معطر FRESH WIND Luxury',
        categoryLabel: 'عطور، منظفات وتجميل',
        summary: 'تصميم وقص CNC دقيق مع طباعة UV عالية الدقة في ورشة WAIL DICO لصالح علامة FRESH WIND.',
        dimensions: '58 × 42 × 188 cm',
        material: 'فوركس مقصوص CNC + إضاءة LED وطباعة UV',
        highlights: ['قص CNC احترافي', 'طباعة UV مقاومة للرطوبة'],
      },
      en: {
        title: 'FRESH WIND Luxury Spray Bottle-Shaped Floor Display',
        categoryLabel: 'Perfumes, Detergents & Beauty',
        summary: 'Custom structural engineering, CNC cutting and HD UV printing built in the WAIL DICO workshop for FRESH WIND.',
        dimensions: '58 × 42 × 188 cm',
        material: 'CNC-sculpted Forex PVC + UV / LED',
        highlights: ['Precision CNC cutting', 'Scratch-resistant HD UV print'],
      },
    },
  },
  {
    id: 'nissou-chocolaterie',
    brandLabel: 'NISSOU',
    category: 'food',
    shelvesCount: 4,
    maxLoadKg: 52,
    shapeStyle: 'arch',
    accentColor: '#991B1B',
    imageSrc: '/assets/aistudio/1795085702095_70ea07e7.jpg',
    locales: {
      fr: {
        title: 'Présentoir double face NISSOU Crêpes & Cookies Chocolaterie',
        categoryLabel: 'Agroalimentaire & Confiserie',
        summary: 'Conception sur mesure, découpe CNC et impression UV HD réalisées dans l’atelier WAIL DICO pour NISSOU.',
        dimensions: '60 × 42 × 178 cm',
        material: 'Forex PVC haute densité + Impression UV HD',
        highlights: ['Découpe CNC haute précision', 'Impression UV HD anti-rayures'],
      },
      ar: {
        title: 'حامل عرض شوكولاتة وكريب NISSOU للحلويات والمحلات (4 رفوف)',
        categoryLabel: 'مواد غذائية وحلويات',
        summary: 'تصميم وقص CNC دقيق مع طباعة UV عالية الدقة في ورشة WAIL DICO لصالح علامة NISSOU.',
        dimensions: '60 × 42 × 178 cm',
        material: 'فوركس PVC عالي الكثافة + طباعة UV مقاومة',
        highlights: ['قص CNC احترافي', 'طباعة UV مقاومة للرطوبة'],
      },
      en: {
        title: 'NISSOU Chocolate Crepes & Cookies Retail Floor Stand',
        categoryLabel: 'Food, Snacks & Confectionery',
        summary: 'Custom structural engineering, CNC cutting and HD UV printing built in the WAIL DICO workshop for NISSOU.',
        dimensions: '60 × 42 × 178 cm',
        material: 'High-density Forex PVC + HD UV Print',
        highlights: ['Precision CNC cutting', 'Scratch-resistant HD UV print'],
      },
    },
  },
  {
    id: 'promotor-g12',
    brandLabel: 'PROMOTOR G12',
    category: 'automotive',
    shelvesCount: 4,
    maxLoadKg: 88,
    shapeStyle: 'stepped',
    accentColor: '#DC2626',
    imageSrc: '/assets/aistudio/1795089363329_2dd509de.jpg',
    locales: {
      fr: {
        title: 'Rack haute charge PROMOTOR Liquide de refroidissement G12+',
        categoryLabel: 'Auto, Huiles & Aérosols',
        summary: 'Conception sur mesure, découpe CNC et impression UV HD réalisées dans l’atelier WAIL DICO pour PROMOTOR G12.',
        dimensions: '62 × 45 × 182 cm',
        material: 'Forex PVC épais 10–18 mm + Renfort haute charge',
        highlights: ['Découpe CNC haute précision', 'Structure renforcée haute charge'],
      },
      ar: {
        title: 'رف ثقيل التحمل لزيوت وسوائل السيارات PROMOTOR G12+',
        categoryLabel: 'سيارات، زيوت ودهانات',
        summary: 'تصميم وقص CNC دقيق مع طباعة UV عالية الدقة في ورشة WAIL DICO لصالح علامة PROMOTOR G12.',
        dimensions: '62 × 45 × 182 cm',
        material: 'فوركس سميك 10–18 مم + تدعيم للأوزان الثقيلة',
        highlights: ['تدعيم للأوزان الثقيلة', 'طباعة UV مقاومة للرطوبة'],
      },
      en: {
        title: 'Heavy-Duty Automotive Coolant Floor Rack — PROMOTOR G12+',
        categoryLabel: 'Automotive, Oils & Sprays',
        summary: 'Custom structural engineering, CNC cutting and HD UV printing built in the WAIL DICO workshop for PROMOTOR G12.',
        dimensions: '62 × 45 × 182 cm',
        material: 'Heavy-duty 10–18mm Forex PVC + Load reinforcement',
        highlights: ['Heavy-load reinforcement', 'Scratch-resistant HD UV print'],
      },
    },
  },
  {
    id: 'sina-pharm-1',
    brandLabel: 'SINA PHARM',
    category: 'pharma',
    shelvesCount: 5,
    maxLoadKg: 60,
    shapeStyle: 'arch',
    accentColor: '#16A34A',
    imageSrc: '/assets/aistudio/1795089463081_5c0516af.jpg',
    locales: {
      fr: {
        title: 'Colonne parapharmacie SINA PHARM 5 tablettes',
        categoryLabel: 'Pharmacies, Optique & Santé',
        summary: 'Conception sur mesure pour pharmacies et parapharmacies.',
        dimensions: '58 × 40 × 182 cm',
        material: 'Forex PVC hygiénique blanc + Renforts rigides',
        highlights: ['Découpe CNC haute précision', 'Finition hygiénique lavable'],
      },
      ar: {
        title: 'حامل عرض منتجات الصيدلية وشبه الصيدلية SINA PHARM (5 رفوف)',
        categoryLabel: 'صيدليات، بصريات وعناية صحية',
        summary: 'تصميم مخصص للصيدليات ومحلات العناية الصحية.',
        dimensions: '58 × 40 × 182 cm',
        material: 'فوركس أبيض طبي + رفوف مقوّاة ثابتة',
        highlights: ['قص CNC احترافي', 'رفوف مقوّاة ثابتة'],
      },
      en: {
        title: 'SINA PHARM 5-Tier Pharmacy & Skincare Display Stand',
        categoryLabel: 'Pharmacies, Optical & Healthcare',
        summary: 'Custom pharmacy floor display built for skincare and OTC lines.',
        dimensions: '58 × 40 × 182 cm',
        material: 'Hygienic White Forex PVC + Reinforced shelves',
        highlights: ['Precision CNC cutting', 'Washable hygienic surface'],
      },
    },
  },
  {
    id: 'cnc-backlit-emblem',
    brandLabel: 'BLASON 3D LED',
    category: 'facades',
    shelvesCount: 1,
    maxLoadKg: 25,
    shapeStyle: 'custom-bottle',
    accentColor: '#16A34A',
    imageSrc: '/assets/aistudio/IMG-20261124-WA0045_77eb519a.jpg',
    locales: {
      fr: {
        title: 'Blason mural 3D multicouche Forex & rétroéclairage LED',
        categoryLabel: 'Façades, Écoles & Décor 3D',
        summary: 'Habillage mural et façades 3D découpées CNC.',
        dimensions: '130 × 130 cm',
        material: 'Habillage Alucobond / Forex 3D CNC + Rétroéclairage',
        highlights: ['Relief 3D multicouche', 'Rétroéclairage LED intégré'],
      },
      ar: {
        title: 'شعار جداري متعدد الطبقات 3D مقصوص CNC مع إضاءة خلفية',
        categoryLabel: 'واجهات المحلات، المدارس وديكور 3D',
        summary: 'تغليف واجهات المحلات والديكور الجداري ثلاثي الأبعاد.',
        dimensions: '130 × 130 cm',
        material: 'تغليف أليكوبوند / فوركس بارز CNC 3D + إضاءة',
        highlights: ['قص بارز 3D متعدد الطبقات', 'إضاءة LED خلفية'],
      },
      en: {
        title: 'Multi-Layer CNC Forex 3D Emblem with Halo Lighting',
        categoryLabel: 'Storefronts, Academies & 3D Murals',
        summary: 'Custom architectural signage and dimensional relief wall decor.',
        dimensions: '130 × 130 cm',
        material: 'Alucobond / CNC 3D Relief Forex + Backlighting',
        highlights: ['Multi-layer CNC relief', 'Integrated LED backlighting'],
      },
    },
  },
  {
    id: 'chokrane-booth-3d',
    brandLabel: 'CHOKRANE EXPO',
    category: 'exhibitions',
    shelvesCount: 4,
    maxLoadKg: 90,
    shapeStyle: 'arch',
    accentColor: '#B91C1C',
    imageSrc: '/assets/aistudio/IMG-20261124-WA0002_c217ef59.jpg',
    locales: {
      fr: {
        title: 'Pavillon d’exposition 3D complet marque CHOKRANE',
        categoryLabel: 'Foires, Salons & Pavillons',
        summary: 'Stand modulaire et comptoir complet pour foires et salons.',
        dimensions: '400 × 300 × 280 cm',
        material: 'Structure modulaire Forex & Bois + Éclairage intégré',
        highlights: ['Structure modulaire réutilisable', 'Installation rapide sur salon'],
      },
      ar: {
        title: 'جناح معرض متكامل ثلاثي الأبعاد لعلامة شكرا CHOKRANE',
        categoryLabel: 'معارض، صالونات وأجنحة عرض',
        summary: 'تصميم وتنفيذ أجنحة المعارض والصالونات المهنية.',
        dimensions: '400 × 300 × 280 cm',
        material: 'هيكل معياري فوركس وخشب + إضاءة مدمجة',
        highlights: ['هيكل معياري قابل للفك والتركيب', 'إضاءة مدمجة'],
      },
      en: {
        title: 'Full 3D Exhibition Pavilion — CHOKRANE',
        categoryLabel: 'Trade Shows, Expos & Pavilions',
        summary: 'Custom trade show booth with backlit counters and modular walls.',
        dimensions: '400 × 300 × 280 cm',
        material: 'Modular Forex & Timber structure + Integrated LED',
        highlights: ['Modular reusable build', 'Integrated LED illumination'],
      },
    },
  },
];

let catalogPromise: Promise<{
  portfolio: RawPortfolioRecord[];
  videos: RawPortfolioVideoRecord[];
}> | null = null;

export function loadSiteCatalog(): Promise<{
  portfolio: RawPortfolioRecord[];
  videos: RawPortfolioVideoRecord[];
}> {
  if (!catalogPromise) {
    catalogPromise = import('./siteCatalog').then((m) => ({
      portfolio: m.SITE_PORTFOLIO_RECORDS,
      videos: m.SITE_VIDEO_RECORDS,
    }));
  }
  return catalogPromise;
}

export function getLocationLabel(lang: Language): string {
  switch (lang) {
    case 'ar':
      return 'خرايسية، الجزائر العاصمة';
    case 'en':
      return 'Khraicia, Algiers, Algeria';
    default:
      return 'Khraicia, Alger, Algérie';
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

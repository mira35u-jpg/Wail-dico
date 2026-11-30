import type { Language } from '../i18n/translations';

export type PortfolioCategory =
  | 'food'
  | 'perfumes'
  | 'pharma'
  | 'automotive'
  | 'facades'
  | 'exhibitions';

export interface LocalizedFields {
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
  shapeStyle: 'arch' | 'custom-bottle' | 'classic' | 'stepped';
  accentColor: string;
  imageSrc: string;
  locales: Record<Language, LocalizedFields>;
}

export interface PortfolioItem extends LocalizedFields {
  id: string;
  brandLabel: string;
  category: PortfolioCategory;
  shelvesCount: number;
  maxLoadKg: number;
  shapeStyle: 'arch' | 'custom-bottle' | 'classic' | 'stepped';
  accentColor: string;
  imageSrc: string;
}

export interface RawPortfolioVideoRecord {
  id: string;
  videoSrc: string;
  posterSrc?: string;
  locales: Record<
    Language,
    {
      title: string;
      categoryLabel: string;
      summary: string;
      highlights: string[];
    }
  >;
}

export interface PortfolioVideo {
  id: string;
  videoSrc: string;
  posterSrc?: string;
  title: string;
  categoryLabel: string;
  summary: string;
  highlights: string[];
}

export const CONTACT_INFO = {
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
  locationCoords: { lat: 36.673223, lng: 2.975626 },
  logoSrc: '/assets/aistudio/1000062027_2__872c09fc.jpeg',
  heroSrc: '/src/assets/images/hero_cnc_display_workshop_1795515488881.jpg',
};

export function getLocationLabel(lang: Language): string {
  switch (lang) {
    case 'ar':
      return 'خرايسية، الجزائر العاصمة';
    case 'en':
      return 'Khraicia, Algiers';
    default:
      return 'Khraicia, Alger';
  }
}

export function getWhatsappUrl(lang: Language, customMessage?: string): string {
  const messages: Record<Language, string> = {
    fr: 'Bonjour WAIL DICO, je souhaite demander un devis pour un présentoir sur mesure.',
    ar: 'السلام عليكم WAIL DICO، أريد طلب عرض سعر لحامل عرض مخصص.',
    en: 'Hello WAIL DICO, I would like to request a quote for a custom display stand.',
  };
  const text = customMessage ?? messages[lang];
  return `https://wa.me/${CONTACT_INFO.whatsappRaw}?text=${encodeURIComponent(text)}`;
}

interface GallerySeed {
  id: string;
  file: string;
  brandLabel: string;
  category: PortfolioCategory;
  shelvesCount: number;
  maxLoadKg: number;
  shapeStyle: 'arch' | 'custom-bottle' | 'classic' | 'stepped';
  accentColor: string;
  frTitle: string;
  arTitle: string;
  enTitle: string;
  frSummary: string;
  arSummary: string;
  enSummary: string;
  dimensions: string;
}

const CATEGORY_LABELS: Record<Language, Record<PortfolioCategory, string>> = {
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

const CATEGORY_MATERIALS: Record<Language, Record<PortfolioCategory, string>> = {
  fr: {
    food: 'Forex PVC haute densité + Impression UV',
    perfumes: 'Forex PVC sculpté CNC + Éclairage LED / UV',
    pharma: 'Forex PVC médical blanc + Tablettes renforcées',
    automotive: 'Forex PVC épais renforcé haute charge + UV',
    facades: 'Habillage Forex PVC / Alucobond + Relief 3D CNC',
    exhibitions: 'Structure modulaire Forex PVC + Impression HD',
  },
  ar: {
    food: 'ألواح الفوركس عالية الكثافة + طباعة UV',
    perfumes: 'فوركس مقصوص CNC + طباعة UV وإضاءة LED',
    pharma: 'فوركس أبيض مقاوم للرطوبة + رفوف مقواة',
    automotive: 'فوركس سميك مدعم للأحمال الثقيلة + طباعة UV',
    facades: 'تغليف فوركس PVC + قص 3D CNC عالي الدقة',
    exhibitions: 'هيكل معياري بالفوركس PVC + طباعة عالية الدقة',
  },
  en: {
    food: 'High-density Forex PVC + UV Print',
    perfumes: 'CNC-sculpted Forex PVC + UV / LED',
    pharma: 'Clean white Forex PVC + Reinforced shelves',
    automotive: 'Heavy-duty thick Forex PVC + UV Print',
    facades: 'Forex PVC cladding + 3D CNC Relief',
    exhibitions: 'Modular Forex PVC booth + HD UV Print',
  },
};

const CATEGORY_HIGHLIGHTS: Record<Language, Record<PortfolioCategory, string[]>> = {
  fr: {
    food: [
      'Découpe CNC nette adaptée aux boîtes et paquets alimentaires',
      'Impression UV résistante à l’humidité et au passage quotidien',
      'Montage rapide sans outils pour supérettes et grossistes',
    ],
    perfumes: [
      'Silhouette sur mesure mettant en valeur flacons et coffrets',
      'Finition soignée des chants avec stabilité des tablettes',
      'Visibilité de marque immédiate dès l’entrée du rayon',
    ],
    pharma: [
      'Surface hygiénique facile à nettoyer en officine',
      'Étagères calibrées pour flacons, tubes et compléments',
      'Encombrement optimisé près du comptoir ou en allée',
    ],
    automotive: [
      'Tablettes renforcées supportant huiles, sprays et bidons lourds',
      'Rebords anti-chute et impression haute résistance aux frottements',
      'Conçu pour stations-service, quincailleries et magasins auto',
    ],
    facades: [
      'Lettres et motifs en relief 3D découpés au millimètre',
      'Rendu visuel impactant pour façades, agences et écoles',
      'Matériaux durables adaptés aux usages intérieurs et vitrines',
    ],
    exhibitions: [
      'Structure légère, démontable et transportable entre foires',
      'Habillage panoramique complet aux couleurs de l’enseigne',
      'Optimisé pour accueil clients et démonstrations produits',
    ],
  },
  ar: {
    food: [
      'قص CNC دقيق يتناسب مع مقاسات العلب والمنتجات الغذائية',
      'طباعة UV ثابتة الألوان ومقاومة للرطوبة والاستعمال اليومي',
      'تركيب سهل وسريع داخل السوبيرات ونقاط البيع',
    ],
    perfumes: [
      'تصميم مجسم جذاب يبرز قوارير العطور وعلب الهدايا',
      'تشطيب متقن للحواف مع ثبات عالٍ للرفوف',
      'حضور بصري قوي للعلامة التجارية من النظرة الأولى',
    ],
    pharma: [
      'أسطح صحية سهلة التنظيف تلائم الصيدليات',
      'رفوف مقسمة بدقة لقوارير العناية والمكملات الطبية',
      'استغلال ذكي للمساحة بجانب الكونتوار أو في الرواق',
    ],
    automotive: [
      'رفوف مدعمة تتحمل وزن الزيوت والعبوات الثقيلة',
      'حواف أمامية واقية مع طباعة مقاومة للخدوش',
      'مثالي لمحلات قطع الغيار، التزييت ومحطات الخدمات',
    ],
    facades: [
      'حروف وأشكال بارزة ثلاثية الأبعاد 3D مقصوصة بدقة عالية',
      'مظهر احترافي يرفع هيبة الواجهات والمدارس والمحلات',
      'خامات متينة تناسب الواجهات الداخلية والخارجية',
    ],
    exhibitions: [
      'هيكل عملي قابل للفك والتركيب والنقل بين المعارض',
      'تغطية بصرية شاملة بهوية العلامة التجارية',
      'مصمم لاستقبال الزوار وعرض المنتجات بأفضل صورة',
    ],
  },
  en: {
    food: [
      'Precision CNC contour matched to packaged food items',
      'Moisture-resistant UV graphics built for daily store traffic',
      'Tool-free assembly for supermarkets and retail stores',
    ],
    perfumes: [
      'Custom silhouette tailored for fragrance bottles and gift sets',
      'Clean edge finishing and balanced shelf spacing',
      'Instant brand visibility across retail aisles',
    ],
    pharma: [
      'Easy-to-sanitize bright white Forex PVC surface',
      'Calibrated compartments for serums, sprays, and supplements',
      'Compact footprint near pharmacy counters',
    ],
    automotive: [
      'Heavy-load shelves engineered for lubricants and spray cans',
      'Protective front lips and abrasion-resistant UV print',
      'Built for auto-parts shops and service stations',
    ],
    facades: [
      'Precision CNC-cut 3D lettering and dimensional wall graphics',
      'High-impact look for storefronts, agencies, and academies',
      'Durable panels suited for indoor walls and shopfronts',
    ],
    exhibitions: [
      'Modular lightweight panels easy to transport between expos',
      'Full panoramic brand coverage in high resolution',
      'Designed for welcoming visitors and live product demos',
    ],
  },
};

const SEEDS: GallerySeed[] = [
  {
    id: 'boldx-mancare-showroom',
    file: 'Editing_shelf_image_for_showroom_3e876748_2K_ed65bcef.jpg',
    brandLabel: 'BOLDX SHOWROOM LED',
    category: 'perfumes',
    shelvesCount: 5,
    maxLoadKg: 58,
    shapeStyle: 'stepped',
    accentColor: '#0F766E',
    frTitle: 'Présentoir showroom lumineux LED BOLDX Mancare 1974 (5 niveaux)',
    arTitle: 'حامل عرض Showroom مضيء LED لعلامة BOLDX Mancare 1974 (5 رفوف)',
    enTitle: 'BOLDX Mancare 1974 LED-Illuminated Showroom Display (5 Tiers)',
    frSummary: 'Présentoir haut de gamme installé en parfumerie et showroom, doté d’un rétroéclairage LED périphérique sur le fronton triangulaire et le flanc latéral sculpté.',
    arSummary: 'حامل عرض فاخر مخصص لصالات العرض ومحلات العطور الكبرى، مزود بإضاءة LED محيطية مدمجة في التاج المثلث واللوح الجانبي المنحوت.',
    enSummary: 'Flagship showroom display stand featuring integrated perimeter LED lighting across its inverted-triangle header and full-height sculpted side wing.',
    dimensions: '62 × 44 × 192 cm',
  },
  {
    id: 'fresh-wind-bottle',
    file: '1795089363329_2dd509de.jpg',
    brandLabel: 'FRESH WIND',
    category: 'perfumes',
    shelvesCount: 5,
    maxLoadKg: 55,
    shapeStyle: 'custom-bottle',
    accentColor: '#0284C7',
    frTitle: 'Présentoir silhouette flacon FRESH WIND (5 niveaux)',
    arTitle: 'حامل عرض مجسم على شكل قارورة لعلامة FRESH WIND (5 رفوف)',
    enTitle: 'FRESH WIND Custom Bottle-Silhouette Display Stand (5 Tiers)',
    frSummary: 'Présentoir en Forex découpé CNC suivant la forme d’un flacon avec 5 tablettes renforcées pour détergents et soins parfumés.',
    arSummary: 'حامل عرض مصمم بالقص الرقمي على هيئة قارورة مع 5 رفوف مدعمة لعرض المعطرات والمنظفات بوضوح في المتاجر.',
    enSummary: 'CNC-contoured Forex display shaped after the product bottle with 5 reinforced shelves for scented care products.',
    dimensions: '58 × 42 × 185 cm',
  },
  {
    id: 'nissou-chocolaterie',
    file: '1795085081535_424489f4.jpg',
    brandLabel: 'NISSOU CHOCO',
    category: 'food',
    shelvesCount: 4,
    maxLoadKg: 50,
    shapeStyle: 'arch',
    accentColor: '#B45309',
    frTitle: 'Présentoir confiserie et chocolat NISSOU (4 niveaux)',
    arTitle: 'حامل عرض شوكولاتة وحلويات NISSOU (4 رفوف)',
    enTitle: 'NISSOU Confectionery & Chocolate Display Stand (4 Tiers)',
    frSummary: 'Structure arquée en Forex avec fronton gourmet et compartiments adaptés aux tablettes et boîtes de chocolat.',
    arSummary: 'حامل عرض بقوس علوي مخصص للشوكولاتة والبسكويت، يبرز التغليف ويضاعف مبيعات الاندفاع بجانب الصندوق.',
    enSummary: 'Arched Forex stand with gourmet header graphics and sized trays for chocolate bars and gift packs.',
    dimensions: '55 × 40 × 175 cm',
  },
  {
    id: 'promotor-g12',
    file: '1795029211737_8136b02c.jpg',
    brandLabel: 'PROMOTOR G12',
    category: 'automotive',
    shelvesCount: 4,
    maxLoadKg: 95,
    shapeStyle: 'classic',
    accentColor: '#DC2626',
    frTitle: 'Présentoir haute charge liquides et huiles PROMOTOR G12',
    arTitle: 'حامل عرض ثقيل لسوائل التبريد وزيوت PROMOTOR G12',
    enTitle: 'PROMOTOR G12 Heavy-Duty Coolant & Oil Display Stand',
    frSummary: 'Présentoir renforcé en Forex haute densité conçu pour supporter bidons de liquide de refroidissement et huiles moteur.',
    arSummary: 'حامل عرض مدعم خصيصاً لوزن قارورات سائل التبريد وزيوت السيارات في محلات قطع الغيار ومحطات التزييت.',
    enSummary: 'Reinforced high-density Forex rack engineered to hold heavy coolant jugs and motor oil cans.',
    dimensions: '64 × 45 × 178 cm',
  },
  {
    id: 'custom-3d-display-01',
    file: '73249a96-ff1b-4c96-84fd-3467927241ef_cb312725.png',
    brandLabel: 'WAIL DICO 3D',
    category: 'facades',
    shelvesCount: 0,
    maxLoadKg: 40,
    shapeStyle: 'stepped',
    accentColor: '#DC2626',
    frTitle: 'Conception 3D et habillage sur mesure WAIL DICO',
    arTitle: 'تصميم ثلاثي الأبعاد وتنفيذ خاص من ورشة WAIL DICO',
    enTitle: 'WAIL DICO Custom 3D Structural Fabrication',
    frSummary: 'Projet complet alliant modélisation 3D, découpe CNC de précision et rendu haute visibilité.',
    arSummary: 'تصميم متكامل يجمع بين الهندسة ثلاثية الأبعاد، قص CNC الدقيق، والإخراج الاحترافي للعلامة التجارية.',
    enSummary: 'Complete fabrication combining 3D engineering, precision CNC routing, and brand visibility.',
    dimensions: 'Sur mesure / حسب المقاس',
  },
];

const EXTRA_FILES: { file: string; category: PortfolioCategory; brand: string }[] = [
  { file: '1795085532321_bbf34e90.jpg', category: 'food', brand: 'WAIL FOOD' },
  { file: '1795085643828_5bec0700.jpg', category: 'food', brand: 'WAIL SNACK' },
  { file: '1795085657168_e3ce2cbc.jpg', category: 'perfumes', brand: 'AROMA CARE' },
  { file: '1795085702095_70ea07e7.jpg', category: 'perfumes', brand: 'LUXE SCENT' },
  { file: '1795085745825_c613793a.jpg', category: 'pharma', brand: 'PHARMA PLUS' },
  { file: '1795089463081_5c0516af.jpg', category: 'perfumes', brand: 'CLEAN PRO' },
  { file: '1795089495223_5c0516af.jpg', category: 'perfumes', brand: 'CLEAN PRO II' },
  { file: '1795089554998_192fb53d.jpg', category: 'automotive', brand: 'AUTO SPRAY' },
  { file: '1795089677551_0e355986.jpg', category: 'pharma', brand: 'DERMA CARE' },
  { file: '1795089744601_385b40ff.jpg', category: 'food', brand: 'DELICE DZ' },
  { file: '1795089848235_580ce9d4.jpg', category: 'perfumes', brand: 'VIORYLE 360' },
  { file: '1795133515572_6fd906a3.jpg', category: 'automotive', brand: 'MOTO LUBE' },
  { file: '1795263201585_edf90a80.jpg', category: 'food', brand: 'CHOCO BAR' },
  { file: '1795263523908_54b4c5ba.jpg', category: 'perfumes', brand: 'FRESH HOME' },
  { file: '1795263696480_0bda2542.jpg', category: 'pharma', brand: 'VITA SANTE' },
  { file: '1795263787525_cd03f5ae.jpg', category: 'automotive', brand: 'TURBO CARE' },
  { file: 'IMG-20261117-WA0010_1258099f.jpg', category: 'facades', brand: 'FACADE 3D' },
  { file: 'IMG-20261117-WA0018_592e309c.jpg', category: 'facades', brand: 'SHOWROOM' },
  { file: 'IMG-20261117-WA0019_1f45b9ab.jpg', category: 'exhibitions', brand: 'EXPO STAND' },
  { file: 'IMG-20261117-WA0024_5acaef08.jpg', category: 'food', brand: 'BISCUIT RACK' },
  { file: 'IMG-20261117-WA0026_de9467a7.jpg', category: 'perfumes', brand: 'BEAUTY STAND' },
  { file: 'IMG-20261117-WA0047_54a1958d.jpg', category: 'pharma', brand: 'PARAPHARMA' },
  { file: 'IMG-20261117-WA0051_c26e425c.jpg', category: 'automotive', brand: 'OIL RACK' },
  { file: 'IMG-20261118-WA0015_42b326ba.jpg', category: 'facades', brand: 'ACADEMY 3D' },
  { file: 'IMG-20261118-WA0085_06780df9.jpg', category: 'exhibitions', brand: 'FOIRE BOOTH' },
  { file: 'IMG-20261118-WA0164_ef3da125.jpg', category: 'facades', brand: 'MURAL 3D' },
  { file: 'IMG-20261118-WA0168_ab254019.jpg', category: 'food', brand: 'SNACK TOWER' },
  { file: 'IMG-20261118-WA0180_0971933f.jpg', category: 'perfumes', brand: 'PARFUM TOWER' },
  { file: 'IMG-20261118-WA0188_3a562897.jpg', category: 'pharma', brand: 'SANTE STAND' },
  { file: 'IMG-20261118-WA0202_b0cc3bbd.jpg', category: 'automotive', brand: 'SPRAY PRO' },
  { file: 'IMG-20261124-WA0002_c217ef59.jpg', category: 'facades', brand: 'ECOLE DECOR' },
  { file: 'IMG-20261124-WA0003_8b7a256d.jpg', category: 'facades', brand: 'VITRINE PRO' },
  { file: 'IMG-20261124-WA0004_20a8ad3f.jpg', category: 'facades', brand: 'ENSEIGNE 3D' },
  { file: 'IMG-20261124-WA0005_6efd6649.jpg', category: 'exhibitions', brand: 'SALON ALGER' },
  { file: 'IMG-20261124-WA0006_25edd7ba.jpg', category: 'exhibitions', brand: 'EVENT KIOSK' },
  { file: 'IMG-20261124-WA0012_d16d2c11.jpg', category: 'food', brand: 'CAFE STAND' },
  { file: 'IMG-20261124-WA0013_469fc74a.jpg', category: 'perfumes', brand: 'COSMETIC UV' },
  { file: 'IMG-20261124-WA0016_673b0496.jpg', category: 'pharma', brand: 'CLINIC DISPLAY' },
  { file: 'IMG-20261124-WA0025_b0276f51.jpg', category: 'automotive', brand: 'ADDITIVE RACK' },
  { file: 'IMG-20261124-WA0027_9c499887.jpg', category: 'facades', brand: 'SCHOOL MURAL' },
  { file: 'IMG-20261124-WA0034_a1929ec9.jpg', category: 'food', brand: 'PASTRY PLV' },
  { file: 'IMG-20261124-WA0036_35f0b8f3.jpg', category: 'perfumes', brand: 'DETERSOL' },
  { file: 'IMG-20261124-WA0037_9d27f8e4.jpg', category: 'pharma', brand: 'OPTIC CARE' },
  { file: 'IMG-20261124-WA0038_cb5a9c0d.jpg', category: 'exhibitions', brand: 'SAFEX STAND' },
  { file: 'IMG-20261124-WA0044_e45b9512.jpg', category: 'food', brand: 'SWEET BOX' },
  { file: 'IMG-20261124-WA0045_77eb519a.jpg', category: 'perfumes', brand: 'SCENT ARCH' },
  { file: 'IMG-20261124-WA0047_8389d6f7.jpg', category: 'automotive', brand: 'CAR POLISH' },
  { file: 'IMG-20261124-WA0048_6e17c668.jpg', category: 'facades', brand: 'AGENCY WRAP' },
  { file: 'IMG-20261124-WA0049_3abc6e08.jpg', category: 'exhibitions', brand: 'PROMO DESK' },
  { file: 'IMG-20261124-WA0050_40e79cad.jpg', category: 'food', brand: 'SNACK PRO' },
  { file: 'IMG-20261124-WA0051_040be743.jpg', category: 'perfumes', brand: 'FLORAL MIST' },
  { file: 'IMG-20261124-WA0052_ea2ae404.jpg', category: 'pharma', brand: 'MED CARE' },
  { file: 'IMG-20261124-WA0053_0aa3d84f.jpg', category: 'automotive', brand: 'COOLANT STAND' },
  { file: 'IMG-20261124-WA0055_70dfeb7d.jpg', category: 'facades', brand: '3D SIGNAGE' },
  { file: 'IMG-20261124-WA0056_0c6502b8.jpg', category: 'food', brand: 'DRINKS PLV' },
  { file: 'IMG-20261124-WA0057_9c5f8d86.jpg', category: 'perfumes', brand: 'SAVON PRO' },
  { file: 'IMG-20261124-WA0058_b6b9201a.jpg', category: 'pharma', brand: 'HERBAL LINE' },
  { file: 'IMG-20261124-WA0059_5314c71a.jpg', category: 'exhibitions', brand: 'EXPO WALL' },
  { file: 'IMG-20261124-WA0060_6e61d75e.jpg', category: 'facades', brand: 'WALL LOGO' },
  { file: 'IMG-20261124-WA0061_c325bf02.jpg', category: 'food', brand: 'GOURMET STAND' },
  { file: 'IMG-20261124-WA0062_63a7b832.jpg', category: 'perfumes', brand: 'ESSENCE PRO' },
  { file: 'IMG-20261124-WA0063_cddd02ff.jpg', category: 'automotive', brand: 'BRAKE CLEAN' },
  { file: 'IMG-20261124-WA0064_a3e3d64b.jpg', category: 'pharma', brand: 'HYGIENE STAND' },
  { file: 'IMG-20261124-WA0065_78091982.jpg', category: 'facades', brand: 'STOREFRONT' },
  { file: 'IMG-20261124-WA0066_1e4b8400.jpg', category: 'exhibitions', brand: 'BOOTH 3D' },
  { file: 'IMG-20261124-WA0067_955ec281.jpg', category: 'food', brand: 'CHIPS RACK' },
  { file: 'IMG-20261124-WA0068_6c54853c.jpg', category: 'perfumes', brand: 'HYDRACARE' },
  { file: 'IMG-20261124-WA0069_3de831f5.jpg', category: 'automotive', brand: 'LUBE TOWER' },
  { file: 'IMG-20261124-WA0070_907d99b4.jpg', category: 'facades', brand: 'ACADEMY WALL' },
  { file: 'IMG-20261124-WA0071_69d693c2.jpg', category: 'exhibitions', brand: 'FOREX PODIUM' },
  { file: 'IMG-20261124-WA0072_899ed64d.jpg', category: 'facades', brand: 'SHOP DECOR' },
];

function buildRecordFromSeed(seed: GallerySeed): RawPortfolioRecord {
  return {
    id: seed.id,
    brandLabel: seed.brandLabel,
    category: seed.category,
    shelvesCount: seed.shelvesCount,
    maxLoadKg: seed.maxLoadKg,
    shapeStyle: seed.shapeStyle,
    accentColor: seed.accentColor,
    imageSrc: `/assets/aistudio/${seed.file}`,
    locales: {
      fr: {
        title: seed.frTitle,
        categoryLabel: CATEGORY_LABELS.fr[seed.category],
        summary: seed.frSummary,
        dimensions: seed.dimensions,
        material: CATEGORY_MATERIALS.fr[seed.category],
        highlights: CATEGORY_HIGHLIGHTS.fr[seed.category],
      },
      ar: {
        title: seed.arTitle,
        categoryLabel: CATEGORY_LABELS.ar[seed.category],
        summary: seed.arSummary,
        dimensions: seed.dimensions,
        material: CATEGORY_MATERIALS.ar[seed.category],
        highlights: CATEGORY_HIGHLIGHTS.ar[seed.category],
      },
      en: {
        title: seed.enTitle,
        categoryLabel: CATEGORY_LABELS.en[seed.category],
        summary: seed.enSummary,
        dimensions: seed.dimensions,
        material: CATEGORY_MATERIALS.en[seed.category],
        highlights: CATEGORY_HIGHLIGHTS.en[seed.category],
      },
    },
  };
}

function buildExtraRecord(
  entry: { file: string; category: PortfolioCategory; brand: string },
  index: number,
): RawPortfolioRecord {
  const num = index + 1;
  const shapes: ('arch' | 'custom-bottle' | 'classic' | 'stepped')[] = [
    'classic',
    'arch',
    'stepped',
    'custom-bottle',
  ];
  const isArchitectural = entry.category === 'facades' || entry.category === 'exhibitions';

  const frTitleByCat: Record<PortfolioCategory, string> = {
    food: `Présentoir Forex alimentation & confiserie — Modèle ${entry.brand}`,
    perfumes: `Présentoir sur mesure parfums & soins — Modèle ${entry.brand}`,
    pharma: `Présentoir pharmacie & parapharmacie — Modèle ${entry.brand}`,
    automotive: `Présentoir renforcé auto & lubrifiants — Modèle ${entry.brand}`,
    facades: `Habillage façade & décoration murale 3D — ${entry.brand}`,
    exhibitions: `Stand d’exposition et foire professionnelle — ${entry.brand}`,
  };
  const arTitleByCat: Record<PortfolioCategory, string> = {
    food: `حامل عرض فوركس للمواد الغذائية والحلويات — ${entry.brand}`,
    perfumes: `حامل عرض مخصص للعطور والمنظفات — ${entry.brand}`,
    pharma: `حامل عرض صيدلي وشبه صيدلي — ${entry.brand}`,
    automotive: `حامل عرض مقوّى لزيوت وبخاخات السيارات — ${entry.brand}`,
    facades: `تغليف واجهة محل وديكور جداري 3D — ${entry.brand}`,
    exhibitions: `جناح عرض للمعارض والفعاليات — ${entry.brand}`,
  };
  const enTitleByCat: Record<PortfolioCategory, string> = {
    food: `Custom Forex Food & Confectionery Stand — ${entry.brand}`,
    perfumes: `Custom Fragrance & Care Display Stand — ${entry.brand}`,
    pharma: `Pharmacy & Parapharmacy Display Rack — ${entry.brand}`,
    automotive: `Heavy-Duty Automotive & Spray Rack — ${entry.brand}`,
    facades: `Storefront Cladding & 3D Mural — ${entry.brand}`,
    exhibitions: `Modular Exhibition & Trade Show Booth — ${entry.brand}`,
  };

  return {
    id: `wail-work-${num}`,
    brandLabel: entry.brand,
    category: entry.category,
    shelvesCount: isArchitectural ? 0 : (index % 2 === 0 ? 4 : 5),
    maxLoadKg: entry.category === 'automotive' ? 90 : 55,
    shapeStyle: shapes[index % shapes.length],
    accentColor: '#DC2626',
    imageSrc: `/assets/aistudio/${entry.file}`,
    locales: {
      fr: {
        title: frTitleByCat[entry.category],
        categoryLabel: CATEGORY_LABELS.fr[entry.category],
        summary: `Réalisation atelier WAIL DICO en Forex haute densité avec découpe CNC de précision et impression UV durable.`,
        dimensions: isArchitectural ? 'Sur mesure' : '60 × 40 × 178 cm',
        material: CATEGORY_MATERIALS.fr[entry.category],
        highlights: CATEGORY_HIGHLIGHTS.fr[entry.category],
      },
      ar: {
        title: arTitleByCat[entry.category],
        categoryLabel: CATEGORY_LABELS.ar[entry.category],
        summary: `تنفيذ ورشة WAIL DICO بألواح الفوركس عالية الكثافة مع قص CNC دقيق وطباعة UV عالية الثبات.`,
        dimensions: isArchitectural ? 'حسب المقاس' : '60 × 40 × 178 سم',
        material: CATEGORY_MATERIALS.ar[entry.category],
        highlights: CATEGORY_HIGHLIGHTS.ar[entry.category],
      },
      en: {
        title: enTitleByCat[entry.category],
        categoryLabel: CATEGORY_LABELS.en[entry.category],
        summary: `Crafted in the WAIL DICO workshop from high-density Forex PVC with precision CNC routing and durable UV printing.`,
        dimensions: isArchitectural ? 'Custom size' : '60 × 40 × 178 cm',
        material: CATEGORY_MATERIALS.en[entry.category],
        highlights: CATEGORY_HIGHLIGHTS.en[entry.category],
      },
    },
  };
}

export const PORTFOLIO_RECORDS: RawPortfolioRecord[] = [
  ...SEEDS.map(buildRecordFromSeed),
  ...EXTRA_FILES.map(buildExtraRecord),
];

export const PORTFOLIO_VIDEO_RECORDS: RawPortfolioVideoRecord[] = [
  {
    id: 'vioryle-rotating-display-video',
    videoSrc: '/assets/aistudio/tiktok_1795528453329_0b726760.mp4',
    locales: {
      fr: {
        title: 'Présentoir rotatif 360° — Vernis à ongles Vioryle',
        categoryLabel: 'Cosmétiques & Beauté (Rotatif)',
        summary:
          'Démonstration en magasin d’un présentoir colonne rotatif à 360° conçu pour Vioryle avec plateaux transparents compartimentés et rotation fluide.',
        highlights: [
          'Base rotative 360° fluide exposant des dizaines de teintes sur une surface compacte',
          'Étagères transparentes compartimentées maintenant chaque flacon aligné',
          'Habillage rose pastel et logo Vioryle sur le fronton, les côtés et le socle inférieur',
        ],
      },
      ar: {
        title: 'حامل عرض دوّار 360 درجة — طلاء الأظافر Vioryle',
        categoryLabel: 'مستحضرات التجميل والعطور (دوّار)',
        summary:
          'فيديو ميداني لحامل عرض عمودي دوّار 360° مصمم خصيصاً لمنتجات Vioryle لطلاء الأظافر: رفوف شفافة مقسمة بدقة تحفظ ثبات القوارير الزجاجية مع حركة دوران سلسة.',
        highlights: [
          'قاعدة دوّارة 360 درجة سلسة تتيح عرض عشرات الألوان على واجهات متعددة في مساحة صغيرة',
          'أدراج ورفوف شفافة مقسمة تحافظ على ترتيب القوارير الزجاجية دون سقوط',
          'تصميم وردي أنيق مع طباعة شعار Vioryle وصور الألوان على الرأس والجوانب والقاعدة',
        ],
      },
      en: {
        title: '360° Rotating Cosmetic Tower Display — Vioryle Nail Polish',
        categoryLabel: 'Cosmetics & Beauty (Rotating)',
        summary:
          'Live in-store showcase of a custom 360-degree rotating column stand for Vioryle nail polish featuring clear compartmentalized trays and smooth swivel rotation.',
        highlights: [
          'Smooth 360° turntable base displays dozens of shades across multiple compact faces',
          'Clear divided shelving cradles glass nail polish bottles securely in neat rows',
          'Full pastel-pink UV graphics across header, side wings, and matching pedestal box',
        ],
      },
    },
  },
  {
    id: 'workshop-showcase-video-1',
    videoSrc: '/assets/aistudio/lv_0_20261122162915_c74d070e.mp4',
    posterSrc: '/assets/aistudio/1795089848235_580ce9d4.jpg',
    locales: {
      fr: {
        title: 'Démonstration réelle — Présentoirs sur mesure WAIL DICO',
        categoryLabel: 'Vidéo terrain & Atelier',
        summary:
          'Découvrez en vidéo la finition, la stabilité et le rendu réel de nos présentoirs fabriqués sur mesure pour vos points de vente.',
        highlights: [
          'Qualité d’assemblage et rigidité des étagères en conditions réelles',
          'Rendu net des couleurs et découpe précise de la façade de marque',
          'Prêt à l’installation immédiate en magasin, parfumerie ou supermarché',
        ],
      },
      ar: {
        title: 'عرض ميداني حي — حوامل عرض مخصصة من WAIL DICO',
        categoryLabel: 'فيديو من أعمالنا وورشتنا',
        summary:
          'شاهد بالفيديو جودة الفينيسيون، متانة التركيب، والحضور الواقعي لحوامل العرض الإعلانية المصنعة حسب الطلب لنقاط البيع.',
        highlights: [
          'صلابة الهيكل وثبات الرفوف عند عرض المنتجات في الميدان',
          'دقة القص والتشطيب مع ألوان طباعة واضحة وجذابة',
          'تصميم جاهز للتركيب المباشر داخل المحلات والفضاءات التجارية',
        ],
      },
      en: {
        title: 'Real Showcase — WAIL DICO Custom Display Stands in Action',
        categoryLabel: 'Field & Workshop Video',
        summary:
          'Watch a close-up video showcasing the finishing quality, structural stability, and real retail presence of our custom display stands.',
        highlights: [
          'Solid assembly and shelf stability under real store conditions',
          'Crisp print colors and precision custom-cut brand silhouettes',
          'Ready for immediate placement in retail stores and supermarkets',
        ],
      },
    },
  },
];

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
    ...record.locales[lang],
  }));
}

export function getPortfolioVideos(lang: Language): PortfolioVideo[] {
  return PORTFOLIO_VIDEO_RECORDS.map((record) => ({
    id: record.id,
    videoSrc: record.videoSrc,
    posterSrc: record.posterSrc,
    ...record.locales[lang],
  }));
}

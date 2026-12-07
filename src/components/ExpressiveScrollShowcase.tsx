import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Moon,
  Pause,
  Play,
  Sun,
} from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSiteData } from '../context/SiteDataContext';
import {
  getLocationLabel,
  type PortfolioCategory,
} from '../data/portfolioData';
import { type Language } from '../i18n/translations';
import { PAGE_HASHES, type PageId } from '../navigation';

import cncRouterImg from '../assets/images/white_cnc_workshop_1796649065959.jpg';
import designers3dImg from '../assets/images/algerian_3d_design_studio_1796648681883.jpg';
import uvPrinterImg from '../assets/images/white_uv_printer_hall_1796649066254.jpg';
import shelvesWorkersImg from '../assets/images/white_assembly_craftsmen_1796649067281.jpg';
import decorInstallImg from '../assets/images/algerian_decor_installation_1796648684140.jpg';
import workshopHeroImg from '../assets/images/white_factory_mass_displays_1796649071116.jpg';

interface ExpressiveScrollShowcaseProps {
  onNavigate: (page: PageId, category?: PortfolioCategory) => void;
  lang: Language;
}

type StudioLightMode = 'dark' | 'white';

interface CraftChapter {
  id: string;
  num: string;
  tag: string;
  kicker: string;
  title: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
  metrics: { label: string; value: string }[];
  productTags?: string[];
}

const UI_LABELS: Record<
  Language,
  {
    atelierLead: string;
    scrollHint: string;
    darkLight: string;
    whiteLight: string;
    lightLabel: string;
    orderBtn: string;
    worksBtn: string;
    prevBtn: string;
    nextBtn: string;
    autoPlay: string;
    pauseAuto: string;
  }
> = {
  fr: {
    atelierLead: 'Atelier WAIL DICO · Fabrication PLV & Décor 3D',
    scrollHint: 'Faites défiler pour suivre les étapes de fabrication',
    darkLight: 'Lumière Sombre',
    whiteLight: 'Lumière Blanche',
    lightLabel: 'Éclairage scène',
    orderBtn: 'Demander un devis WhatsApp',
    worksBtn: 'Voir nos réalisations',
    prevBtn: 'Précédent',
    nextBtn: 'Suivant',
    autoPlay: 'Diaporama',
    pauseAuto: 'Pause',
  },
  ar: {
    atelierLead: 'ورشة WAIL DICO · قص الفوركس وتصنيع الرفوف والديكور',
    scrollHint: 'مرّر للأسفل لمشاهدة مراحل العمل والمنتجات ثم أعمالنا',
    darkLight: 'إضاءة داكنة',
    whiteLight: 'إضاءة بيضاء',
    lightLabel: 'وضع الإضاءة',
    orderBtn: 'اطلب عرض سعر عبر واتساب',
    worksBtn: 'تصفح الأعمال المنفذة',
    prevBtn: 'السابق',
    nextBtn: 'التالي',
    autoPlay: 'عرض متحرك',
    pauseAuto: 'إيقاف العرض',
  },
  en: {
    atelierLead: 'WAIL DICO Workshop · CNC Forex, Racks & 3D Decor',
    scrollHint: 'Scroll to explore workshop stages before our client work',
    darkLight: 'Dark Light',
    whiteLight: 'White Light',
    lightLabel: 'Studio light',
    orderBtn: 'Request Quote on WhatsApp',
    worksBtn: 'Explore Client Work',
    prevBtn: 'Previous',
    nextBtn: 'Next',
    autoPlay: 'Slideshow',
    pauseAuto: 'Pause',
  },
};

function buildCraftChapters(
  lang: Language,
  totalWorks: number,
  countsByCat: Record<PortfolioCategory, number>,
): CraftChapter[] {
  if (lang === 'ar') {
    return [
      {
        id: 'cnc-machines',
        num: '01',
        tag: 'ماكينات CNC',
        kicker: 'المرحلة 01 · أجهزة قص الفوركس',
        title: 'قص رقمي دقيق لألواح الفوركس بأحدث ماكينات CNC',
        description:
          'نبدأ بقص ألواح الفوركس عالية الكثافة (من 5 إلى 18 مم) على ماكينات CNC لنصنع شكل القارورة أو العلبة أو التاج المقوّس بدقة الملليمتر دون أي حواف خشنة.',
        imageSrc: cncRouterImg,
        imageAlt: 'ماكينة قص CNC تقص ألواح الفوركس بدقة داخل ورشة WAIL DICO',
        metrics: [
          { label: 'سُمك الفوركس', value: '5 – 18 مم' },
          { label: 'دقة القص CNC', value: '0.1 مم' },
          { label: 'التشكيل', value: '100% مخصص' },
        ],
      },
      {
        id: 'design-team',
        num: '02',
        tag: 'فريق التصميم 3D',
        kicker: 'المرحلة 02 · عمال التصميم والهندسة',
        title: 'فريق التصميم يجهز المجسم ثلاثي الأبعاد قبل الإنتاج',
        description:
          'يقوم مصممونا بدراسة مقاس عبوتك وهوية علامتك لتصميم الحامل 3D CAD واختيار الألوان والخامات المناسبة حتى تشاهد النتيجة النهائية قبل قص قطعة واحدة.',
        imageSrc: designers3dImg,
        imageAlt: 'مصمم يشتغل على تصميم ثلاثي الأبعاد لحامل عرض مع عينات الفوركس',
        metrics: [
          { label: 'تسليم التصميم', value: '24 – 72 ساعة' },
          { label: 'علامات مجهزة', value: '+120 علامة' },
          { label: 'مطابقة الألوان', value: '100%' },
        ],
      },
      {
        id: 'uv-printing',
        num: '03',
        tag: 'الطباعة المباشرة UV',
        kicker: 'المرحلة 03 · طباعة UV المقاومة',
        title: 'طباعة UV عالية الدقة مباشرة على ألواح الفوركس',
        description:
          'نطبع شعار علامتك التجارية وصور المنتجات مباشرة على الفوركس بتقنية UV المضادة للخدش والرطوبة، لتبقى الألوان واضحة وحية طوال سنوات في المحلات.',
        imageSrc: uvPrinterImg,
        imageAlt: 'طابعة UV صناعية تطبع رسومات عالية الدقة على ألواح الفوركس',
        metrics: [
          { label: 'الدقة', value: 'UV HD' },
          { label: 'الحماية', value: 'ضد الرطوبة' },
          { label: 'الألوان', value: 'ثابتة للعرض' },
        ],
      },
      {
        id: 'shelf-craftsmen',
        num: '04',
        tag: 'عمل الرفوف والتركيب',
        kicker: 'المرحلة 04 · عمال التركيب وبناء الرفوف',
        title: 'فنيّون مختصون في تجميع وتدعيم الرفوف وإضاءة LED',
        description:
          'يقوم عمال الورشة بتركيب الرفوف متعددة الطوابق وتدعيمها هيكلياً لتحمل الأوزان الثقيلة مثل قوارير الزجاج وعبوات الزيوت والمنظفات مع تركيب إضاءة LED عند الطلب.',
        imageSrc: shelvesWorkersImg,
        imageAlt: 'عمال الورشة يقومون بتركيب وتدعيم رفوف حامل عرض من الفوركس',
        metrics: [
          { label: 'عدد الرفوف', value: '3 – 5 طوابق' },
          { label: 'قدرة التحمل', value: '45 – 95 كغ' },
          { label: 'القاعدة', value: 'معزولة ومتينة' },
        ],
      },
      {
        id: 'decor-installation',
        num: '05',
        tag: 'الديكور وواجهات 3D',
        kicker: 'المرحلة 05 · عمال الديكور وتغليف الواجهات',
        title: 'ديكور جداري 3D، واجهات محلات وتجهيز مدارس ومراكز تدريب',
        description:
          'يتنقل فريق التركيب لتغليف واجهات المحلات التجارية والوكالات وإنجاز الجداريات ثلاثية الأبعاد للمدارس ومراكز التكوين وأجنحة المعارض باحترافية عالية.',
        imageSrc: decorInstallImg,
        imageAlt: 'فنيو التركيب يثبتون ديكورات جدارية ثلاثية الأبعاد 3D من الفوركس',
        metrics: [
          { label: 'التنقل', value: '58 ولاية' },
          { label: 'التخصصات', value: 'محلات ومدارس' },
          { label: 'التنفيذ', value: 'جاهز للعرض' },
        ],
      },
      {
        id: 'products-range',
        num: '06',
        tag: 'المنتجات والكميات',
        kicker: 'المرحلة 06 · المنتجات التي نصنعها في الشركة',
        title: `6 أصناف رئيسية وأكثر من ${totalWorks} نموذجاً منفذاً`,
        description:
          'نصنع حوامل العرض والرفوف والديكور لـ 6 قطاعات متكاملة: المواد الغذائية، العطور والمنظفات، الصيدليات، زيوت السيارات، واجهات المحلات والمدارس 3D، وأجنحة المعارض.',
        imageSrc: workshopHeroImg,
        imageAlt: 'نظرة شاملة على منتجات وورشة WAIL DICO لصناعة حوامل العرض',
        metrics: [
          { label: 'أصناف المنتجات', value: '6 قطاعات' },
          { label: 'نماذج موثقة', value: `${totalWorks} مشروع` },
          { label: 'طاقة الإنتاج', value: 'تغطية وطنية' },
        ],
        productTags: [
          `مواد غذائية (${countsByCat.food})`,
          `عطور ومنظفات (${countsByCat.perfumes})`,
          `صيدليات (${countsByCat.pharma})`,
          `سيارات وزيوت (${countsByCat.automotive})`,
          `واجهات وديكور 3D (${countsByCat.facades})`,
          `معارض وفعاليات (${countsByCat.exhibitions})`,
        ],
      },
    ];
  }

  if (lang === 'en') {
    return [
      {
        id: 'cnc-machines',
        num: '01',
        tag: 'CNC Forex Machines',
        kicker: 'Stage 01 · Precision Forex Machinery',
        title: 'CNC routing of high-density Forex sheets down to the millimeter',
        description:
          'Every project begins on our industrial CNC routers cutting 5mm–18mm rigid Forex PVC into custom bottle silhouettes, arched headers, and interlocking structural panels.',
        imageSrc: cncRouterImg,
        imageAlt: 'CNC router cutting custom Forex PVC display stand sheets inside the workshop',
        metrics: [
          { label: 'Forex Gauge', value: '5 – 18 mm' },
          { label: 'CNC Precision', value: '0.1 mm' },
          { label: 'Profiles', value: '100% Custom' },
        ],
      },
      {
        id: 'design-team',
        num: '02',
        tag: '3D Design Studio',
        kicker: 'Stage 02 · Design & 3D Modeling Team',
        title: 'Our designers build a 3D CAD mockup before cutting begins',
        description:
          'Our design team maps your exact product packaging, color palette, and retail footprint into a full 3D structural blueprint so you approve every millimeter upfront.',
        imageSrc: designers3dImg,
        imageAlt: 'Industrial designer modeling a 3D retail stand on screen with Forex material samples',
        metrics: [
          { label: '3D Proof', value: '24 – 72 hrs' },
          { label: 'Brands Modeled', value: '120+' },
          { label: 'Color Match', value: 'Brand Exact' },
        ],
      },
      {
        id: 'uv-printing',
        num: '03',
        tag: 'UV Flatbed Print',
        kicker: 'Stage 03 · Direct UV Printing',
        title: 'Vivid high-resolution UV printing directly onto Forex boards',
        description:
          'Our industrial UV flatbed printers apply crisp graphics directly onto rigid panels—scratch-resistant and moisture-proof for years of supermarket floor cleaning.',
        imageSrc: uvPrinterImg,
        imageAlt: 'UV flatbed printer applying high-resolution graphics directly onto Forex PVC sheets',
        metrics: [
          { label: 'Resolution', value: 'UV HD' },
          { label: 'Durability', value: 'Waterproof' },
          { label: 'Finish', value: 'Anti-Scratch' },
        ],
      },
      {
        id: 'shelf-craftsmen',
        num: '04',
        tag: 'Shelf Assembly Team',
        kicker: 'Stage 04 · Assembly & Shelf Reinforcement',
        title: 'Workshop craftsmen assembling heavy-duty tiers & LED framing',
        description:
          'Our technicians assemble and structurally reinforce multi-tier shelving for heavy glass bottles, detergents, and motor oils with optional perimeter LED lighting.',
        imageSrc: shelvesWorkersImg,
        imageAlt: 'Workshop technicians assembling and reinforcing a custom multi-tier Forex display stand',
        metrics: [
          { label: 'Shelf Tiers', value: '3 – 5 Levels' },
          { label: 'Load Capacity', value: '45 – 95 kg' },
          { label: 'Plinth Base', value: 'Reinforced' },
        ],
      },
      {
        id: 'decor-installation',
        num: '05',
        tag: '3D Decor & Install',
        kicker: 'Stage 05 · On-Site Installation & 3D Murals',
        title: 'Shopfront cladding, 3D relief walls & academy interiors',
        description:
          'Our field installation crew wraps commercial storefronts and mounts dimensional 3D CNC murals for schools, training centers, and trade show pavilions across Algeria.',
        imageSrc: decorInstallImg,
        imageAlt: 'Installation technicians mounting 3D Forex wall relief decor panels inside an academy showroom',
        metrics: [
          { label: 'Coverage', value: '58 Wilayas' },
          { label: 'Scope', value: 'Shops & Schools' },
          { label: 'Handover', value: 'Turnkey Fit' },
        ],
      },
      {
        id: 'products-range',
        num: '06',
        tag: 'Product Lines',
        kicker: 'Stage 06 · Our Product Lines & Production Scale',
        title: `6 specialized product lines · ${totalWorks}+ real builds`,
        description:
          'We manufacture across 6 core lines: Food & Confectionery, Perfumes & Detergents, Pharmacy Racks, Heavy Automotive Stands, Storefronts & 3D Murals, and Trade Show Booths.',
        imageSrc: workshopHeroImg,
        imageAlt: 'Overview of WAIL DICO custom display manufacturing and product lines',
        metrics: [
          { label: 'Product Lines', value: '6 Sectors' },
          { label: 'Completed Works', value: `${totalWorks} Models` },
          { label: 'Delivery', value: 'Nationwide' },
        ],
        productTags: [
          `Food & Snacks (${countsByCat.food})`,
          `Perfumes & Care (${countsByCat.perfumes})`,
          `Pharmacy (${countsByCat.pharma})`,
          `Auto & Oils (${countsByCat.automotive})`,
          `Facades & 3D (${countsByCat.facades})`,
          `Expo Booths (${countsByCat.exhibitions})`,
        ],
      },
    ];
  }

  return [
    {
      id: 'cnc-machines',
      num: '01',
      tag: 'Machines CNC Forex',
      kicker: 'Étape 01 · Machines & Découpe Forex',
      title: 'Découpe CNC de précision sur panneaux Forex haute densité',
      description:
        'Chaque projet démarre sur nos fraiseuses CNC qui découpent le Forex (5 à 18 mm) au millimètre près : silhouettes de flacons, frontons arqués et tablettes sur mesure.',
      imageSrc: cncRouterImg,
      imageAlt: 'Machine CNC en train de découper des panneaux Forex blancs dans l’atelier WAIL DICO',
      metrics: [
        { label: 'Épaisseur Forex', value: '5 – 18 mm' },
        { label: 'Précision CNC', value: '0,1 mm' },
        { label: 'Découpe', value: '100% Sur mesure' },
      ],
    },
    {
      id: 'design-team',
      num: '02',
      tag: 'Équipe Design 3D',
      kicker: 'Étape 02 · Designers & Modélisation 3D',
      title: 'Notre équipe de designers modélise votre stand en 3D avant coupe',
      description:
        'Nos concepteurs intègrent les dimensions exactes de vos emballages et votre charte graphique en 3D CAD pour validation complète avant le lancement en atelier.',
      imageSrc: designers3dImg,
      imageAlt: 'Designer industriel travaillant sur un modèle 3D de présentoir avec échantillons Forex',
      metrics: [
        { label: 'Aperçu 3D', value: '24h – 72h' },
        { label: 'Marques équipées', value: '+120' },
        { label: 'Fidélité teinte', value: '100%' },
      ],
    },
    {
      id: 'uv-printing',
      num: '03',
      tag: 'Impression UV',
      kicker: 'Étape 03 · Impression UV Directe',
      title: 'Impression UV haute définition directe sur panneaux rigides',
      description:
        'Nos imprimantes UV grand format impriment directement sur le Forex avec une tenue durable contre l’humidité, les frottements et le nettoyage quotidien en magasin.',
      imageSrc: uvPrinterImg,
      imageAlt: 'Imprimante UV grand format imprimant des graphismes sur plaques Forex',
      metrics: [
        { label: 'Définition', value: 'UV HD' },
        { label: 'Résistance', value: 'Anti-humidité' },
        { label: 'Protection', value: 'Anti-rayures' },
      ],
    },
    {
      id: 'shelf-craftsmen',
      num: '04',
      tag: 'Montage & Étagères',
      kicker: 'Étape 04 · Ouvriers d’Assemblage & Étagères',
      title: 'Montage de tablettes renforcées et intégration LED en atelier',
      description:
        'Nos techniciens assemblent et renforcent chaque étagère pour supporter flacons en verre, détergents ou bidons d’huile lourds, avec options rétroéclairage LED.',
      imageSrc: shelvesWorkersImg,
      imageAlt: 'Techniciens assemblant et renforçant les étagères d’un présentoir en Forex',
      metrics: [
        { label: 'Niveaux', value: '3 – 5 Étagères' },
        { label: 'Charge max', value: '45 – 95 kg' },
        { label: 'Socle', value: 'Renforcé' },
      ],
    },
    {
      id: 'decor-installation',
      num: '05',
      tag: 'Décor & Pose 3D',
      kicker: 'Étape 05 · Pose Décor 3D & Façades',
      title: 'Habillage de façades, décors muraux 3D & centres de formation',
      description:
        'Notre équipe de pose intervient sur site pour habiller vitrines commerciales, poser des fresques murales 3D dans les écoles et monter vos stands d’exposition.',
      imageSrc: decorInstallImg,
      imageAlt: 'Spécialistes installant des panneaux décoratifs muraux 3D en Forex dans un espace commercial',
      metrics: [
        { label: 'Couverture', value: '58 Wilayas' },
        { label: 'Espaces', value: 'Magasins & Écoles' },
        { label: 'Livraison', value: 'Clé en main' },
      ],
    },
    {
      id: 'products-range',
      num: '06',
      tag: 'Gammes & Volumes',
      kicker: 'Étape 06 · Nos 6 Gammes de Produits Fabriqués',
      title: `6 gammes de produits · +${totalWorks} réalisations terrain`,
      description:
        'Nous fabriquons pour 6 secteurs complets : Alimentation, Parfums & Détergents, Pharmacie, Auto & Lubrifiants, Façades & Décoration 3D, et Stands d’Exposition.',
      imageSrc: workshopHeroImg,
      imageAlt: 'Vue d’ensemble de la production et des gammes de présentoirs WAIL DICO',
      metrics: [
        { label: 'Gammes', value: '6 Secteurs' },
        { label: 'Modèles réels', value: `${totalWorks} Projets` },
        { label: 'Expédition', value: 'Toute l’Algérie' },
      ],
      productTags: [
        `Alimentation (${countsByCat.food})`,
        `Parfums & Soin (${countsByCat.perfumes})`,
        `Pharmacie (${countsByCat.pharma})`,
        `Auto & Huiles (${countsByCat.automotive})`,
        `Façades & 3D (${countsByCat.facades})`,
        `Foires & Stands (${countsByCat.exhibitions})`,
      ],
    },
  ];
}

export function ExpressiveScrollShowcase({
  onNavigate,
  lang,
}: ExpressiveScrollShowcaseProps) {
  const { contact, getLocalizedPortfolio, buildWhatsappUrl } = useSiteData();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  const prefersReduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [slideDir, setSlideDir] = useState<1 | -1>(1);
  const [isMobileAutoPlaying, setIsMobileAutoPlaying] = useState(true);
  const [isDesktopAutoPlaying, setIsDesktopAutoPlaying] = useState(false);
  const [isTouchPaused, setIsTouchPaused] = useState(false);
  const [lightMode, setLightMode] = useState<StudioLightMode>('dark');
  const isRtl = lang === 'ar';
  const labels = UI_LABELS[lang];

  const allItems = useMemo(() => getLocalizedPortfolio(lang), [getLocalizedPortfolio, lang]);
  const countsByCat = useMemo<Record<PortfolioCategory, number>>(
    () => ({
      food: allItems.filter((i) => i.category === 'food').length,
      perfumes: allItems.filter((i) => i.category === 'perfumes').length,
      pharma: allItems.filter((i) => i.category === 'pharma').length,
      automotive: allItems.filter((i) => i.category === 'automotive').length,
      facades: allItems.filter((i) => i.category === 'facades').length,
      exhibitions: allItems.filter((i) => i.category === 'exhibitions').length,
    }),
    [allItems],
  );

  const chapters = useMemo(
    () => buildCraftChapters(lang, allItems.length, countsByCat),
    [lang, allItems.length, countsByCat],
  );

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  useEffect(() => {
    return scrollYProgress.on('change', (latest) => {
      const idx = Math.min(
        chapters.length - 1,
        Math.max(0, Math.round(latest * (chapters.length - 1))),
      );
      setActiveIndex(idx);
    });
  }, [scrollYProgress, chapters.length]);

  const spotlightScale = useTransform(
    scrollYProgress,
    [0, 0.25, 0.5, 0.75, 1],
    [1, 1.07, 0.96, 1.05, 1],
  );
  const progressScaleY = useTransform(scrollYProgress, [0, 1], [0.06, 1]);

  const scrollToChapter = useCallback(
    (index: number) => {
      const el = containerRef.current;
      if (!el || typeof window === 'undefined') {
        setActiveIndex(index);
        return;
      }
      const rect = el.getBoundingClientRect();
      const topAbsolute = window.scrollY + rect.top;
      const scrollableDistance = el.offsetHeight - window.innerHeight;
      const ratio = chapters.length > 1 ? index / (chapters.length - 1) : 0;
      window.scrollTo({
        top: topAbsolute + scrollableDistance * ratio,
        behavior: prefersReduced ? 'auto' : 'smooth',
      });
    },
    [chapters.length, prefersReduced],
  );

  const selectMobileChapter = useCallback(
    (nextIndex: number) => {
      const normalized = (nextIndex + chapters.length) % chapters.length;
      setSlideDir(normalized >= activeIndex ? 1 : -1);
      setActiveIndex(normalized);
    },
    [activeIndex, chapters.length],
  );

  // Automatic animated slideshow for mobile/tablet (< lg)
  useEffect(() => {
    if (prefersReduced || !isMobileAutoPlaying || isTouchPaused) {
      return;
    }
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
      return;
    }
    const timer = window.setInterval(() => {
      setSlideDir(1);
      setActiveIndex((prev) => (prev + 1) % chapters.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [prefersReduced, isMobileAutoPlaying, isTouchPaused, chapters.length, activeIndex]);

  // Optional desktop auto-slideshow (on-demand toggle)
  useEffect(() => {
    if (prefersReduced || !isDesktopAutoPlaying) {
      return;
    }
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      return;
    }
    const timer = window.setInterval(() => {
      const next = (activeIndex + 1) % chapters.length;
      scrollToChapter(next);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [prefersReduced, isDesktopAutoPlaying, activeIndex, chapters.length, scrollToChapter]);

  const currentChapter = chapters[activeIndex] ?? chapters[0];
  const isWhiteLight = lightMode === 'white';
  const slideOffset = isRtl ? -36 * slideDir : 36 * slideDir;

  return (
    <section
      id="top"
      aria-label={contact.brandName}
      className={`relative transition-colors duration-300 ${
        isWhiteLight
          ? 'bg-[#F6F5F0] text-[#111115]'
          : 'bg-[#070709] text-[#F5F3EE]'
      }`}
    >
      {/* DESKTOP EXPRESSIVE CRAFT STAGE (lg+) */}
      <div
        ref={containerRef}
        className="relative hidden lg:block"
        style={{ height: `${chapters.length * 90}vh` }}
      >
        <div
          className={`sticky top-16 flex h-[calc(100vh-4rem)] w-full items-center overflow-hidden transition-colors duration-300 ${
            isWhiteLight ? 'bg-[#F6F5F0]' : 'bg-[#070709]'
          }`}
        >
          {/* Studio Spotlight Effect (Dark Amber-White Glow vs Bright White Studio Halo) */}
          <motion.div
            aria-hidden="true"
            style={prefersReduced ? undefined : { scale: spotlightScale }}
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <div
              className="h-[82vh] w-[82vh] rounded-full blur-3xl transition-all duration-300"
              style={{
                background: isWhiteLight
                  ? 'radial-gradient(circle, rgba(255,255,255,0.98) 0%, rgba(245,158,11,0.18) 46%, rgba(220,38,38,0.06) 68%, transparent 80%)'
                  : 'radial-gradient(circle, rgba(255,255,255,0.16) 0%, rgba(245,158,11,0.24) 36%, rgba(220,38,38,0.06) 62%, transparent 78%)',
              }}
            />
          </motion.div>

          <div className="relative z-10 mx-auto grid w-full max-w-[1440px] grid-cols-12 items-center gap-8 px-8 xl:px-12">
            {/* LEFT COLUMN: Craft Stage Title, Workers/Machines Story & Product Counts */}
            <div className="col-span-5 flex flex-col justify-center">
              {/* Top Stage Bar: Workshop Lead + Studio Light Toggle (White vs Dark) */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase">
                  <span className={isWhiteLight ? 'text-amber-700' : 'text-amber-400'}>
                    {labels.atelierLead}
                  </span>
                  <span
                    aria-hidden="true"
                    className={isWhiteLight ? 'text-zinc-400' : 'text-zinc-600'}
                  >
                    ·
                  </span>
                  <span className={isWhiteLight ? 'text-zinc-600' : 'text-zinc-400'}>
                    {getLocationLabel(lang)}
                  </span>
                </div>
              </div>

              {/* Studio Light Switcher + On-Demand Slideshow Toggle */}
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <span
                  className={`text-xs font-semibold ${
                    isWhiteLight ? 'text-zinc-500' : 'text-zinc-400'
                  }`}
                >
                  {labels.lightLabel}:
                </span>
                <div
                  role="group"
                  aria-label={labels.lightLabel}
                  className={`inline-flex items-center gap-1 rounded-lg border p-0.5 ${
                    isWhiteLight
                      ? 'border-zinc-300 bg-white'
                      : 'border-white/15 bg-[#121218]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setLightMode('dark')}
                    aria-pressed={!isWhiteLight}
                    className={`inline-flex min-h-8 items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-bold whitespace-nowrap transition-colors ${
                      !isWhiteLight
                        ? 'bg-amber-400 text-black'
                        : 'text-zinc-600 hover:text-zinc-950'
                    }`}
                  >
                    <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{labels.darkLight}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightMode('white')}
                    aria-pressed={isWhiteLight}
                    className={`inline-flex min-h-8 items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-bold whitespace-nowrap transition-colors ${
                      isWhiteLight
                        ? 'bg-zinc-950 text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{labels.whiteLight}</span>
                  </button>
                </div>

                {!prefersReduced && (
                  <button
                    type="button"
                    onClick={() => setIsDesktopAutoPlaying((prev) => !prev)}
                    aria-pressed={isDesktopAutoPlaying}
                    className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-bold whitespace-nowrap transition-colors ${
                      isDesktopAutoPlaying
                        ? isWhiteLight
                          ? 'border-red-600 bg-red-600 text-white'
                          : 'border-amber-400 bg-amber-400 text-black'
                        : isWhiteLight
                          ? 'border-zinc-300 bg-white text-zinc-800 hover:border-zinc-900'
                          : 'border-white/15 bg-[#121218] text-zinc-200 hover:border-amber-400/50'
                    }`}
                  >
                    {isDesktopAutoPlaying ? (
                      <Pause className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    )}
                    <span>
                      {isDesktopAutoPlaying ? labels.pauseAuto : labels.autoPlay}
                    </span>
                  </button>
                )}
              </div>

              <div className="mt-5 min-h-[215px]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={currentChapter.id}
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -10 }}
                    transition={
                      prefersReduced
                        ? { duration: 0 }
                        : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
                    }
                  >
                    <p
                      className={`text-xs font-bold tracking-widest uppercase ${
                        isWhiteLight ? 'text-red-700' : 'text-amber-400'
                      }`}
                    >
                      {currentChapter.kicker}
                    </p>

                    <h1
                      className={`font-editorial mt-2.5 font-semibold tracking-tight leading-[1.08] ${
                        isWhiteLight ? 'text-zinc-950' : 'text-[#F5F3EE]'
                      }`}
                      style={{
                        fontSize: 'clamp(2.25rem, 3.3vw, 3.6rem)',
                        textWrap: 'balance',
                      }}
                    >
                      {currentChapter.title}
                    </h1>

                    <p
                      className={`mt-3.5 max-w-lg text-sm leading-relaxed xl:text-base ${
                        isWhiteLight ? 'text-zinc-700' : 'text-zinc-300'
                      }`}
                    >
                      {currentChapter.description}
                    </p>

                    {/* Product Range Breakdown when on Stage 06 */}
                    {currentChapter.productTags && (
                      <p
                        className={`mt-3 text-xs font-semibold leading-relaxed ${
                          isWhiteLight ? 'text-zinc-800' : 'text-amber-300/95'
                        }`}
                      >
                        {currentChapter.productTags.join(' · ')}
                      </p>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Clean Metrics Row */}
              <dl
                className={`mt-5 grid grid-cols-3 gap-4 border-y py-3.5 text-sm ${
                  isWhiteLight ? 'border-zinc-300' : 'border-white/10'
                }`}
              >
                {currentChapter.metrics.map((m) => (
                  <div key={m.label}>
                    <dt
                      className={`text-xs ${
                        isWhiteLight ? 'text-zinc-500' : 'text-zinc-400'
                      }`}
                    >
                      {m.label}
                    </dt>
                    <dd
                      className={`font-mono-nums mt-1 font-bold ${
                        isWhiteLight ? 'text-zinc-950' : 'text-white'
                      }`}
                    >
                      {m.value}
                    </dd>
                  </div>
                ))}
              </dl>

              {/* Primary CTAs */}
              <div className="mt-6 flex flex-wrap items-center gap-3.5">
                <a
                  href={buildWhatsappUrl(lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-bold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-red-500 focus-visible:outline-2 focus-visible:outline-amber-400"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{labels.orderBtn}</span>
                </a>

                <a
                  href={PAGE_HASHES.works}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('works');
                  }}
                  className={`inline-flex min-h-11 items-center gap-2 rounded-lg border px-5 py-2.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    isWhiteLight
                      ? 'border-zinc-300 bg-white text-zinc-900 hover:border-zinc-900'
                      : 'border-white/15 bg-white/5 text-zinc-100 hover:border-amber-400/50 hover:bg-white/10'
                  }`}
                >
                  <span>{labels.worksBtn}</span>
                  {isRtl ? (
                    <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                </a>
              </div>

              <div
                className={`mt-5 flex items-center gap-2 text-xs ${
                  isWhiteLight ? 'text-zinc-600' : 'text-zinc-400'
                }`}
              >
                <ArrowDown
                  className={`h-3.5 w-3.5 ${
                    isWhiteLight ? 'text-red-600' : 'text-amber-400'
                  }`}
                  aria-hidden="true"
                />
                <span>{labels.scrollHint}</span>
              </div>
            </div>

            {/* CENTER COLUMN: Crisp Unobstructed 4:3 Workshop Visual with Studio Light Halo */}
            <div
              className="col-span-5 flex items-center justify-center"
              style={{ perspective: '1200px' }}
            >
              <div className="relative aspect-[4/3] w-full max-w-[580px]">
                {chapters.map((chapter, index) => (
                  <StageCard
                    key={chapter.id}
                    chapter={chapter}
                    index={index}
                    total={chapters.length}
                    isActive={index === activeIndex}
                    isWhiteLight={isWhiteLight}
                    progress={scrollYProgress}
                    reduced={Boolean(prefersReduced)}
                  />
                ))}
              </div>
            </div>

            {/* RIGHT COLUMN: Editorial Numbering & Interactive Stage Selector (01–06) */}
            <div className="col-span-2 flex flex-col items-end justify-center gap-7">
              <div className="text-end">
                <span
                  className={`block text-xs font-medium tracking-widest uppercase ${
                    isWhiteLight ? 'text-zinc-500' : 'text-zinc-400'
                  }`}
                >
                  {currentChapter.tag}
                </span>
                <span
                  className={`font-editorial font-mono-nums mt-1 block text-6xl font-semibold tracking-tight xl:text-7xl ${
                    isWhiteLight ? 'text-zinc-950' : 'text-white'
                  }`}
                >
                  {currentChapter.num}
                </span>
              </div>

              <div className="flex items-stretch gap-3.5">
                <div className="flex flex-col items-end gap-1.5">
                  {chapters.map((chapter, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <button
                        key={chapter.id}
                        type="button"
                        onClick={() => scrollToChapter(idx)}
                        className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-end transition-colors ${
                          isActive
                            ? isWhiteLight
                              ? 'text-red-600'
                              : 'text-amber-400'
                            : isWhiteLight
                              ? 'text-zinc-500 hover:text-zinc-950'
                              : 'text-zinc-500 hover:text-zinc-200'
                        }`}
                      >
                        <span className="max-w-[125px] truncate text-xs font-semibold">
                          {chapter.tag}
                        </span>
                        <span className="font-mono-nums text-xs font-bold">
                          {chapter.num}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Vertical Progress Track */}
                <div
                  className={`relative w-0.5 overflow-hidden rounded-full ${
                    isWhiteLight ? 'bg-zinc-300' : 'bg-white/10'
                  }`}
                >
                  <motion.div
                    style={
                      prefersReduced
                        ? { height: `${((activeIndex + 1) / chapters.length) * 100}%` }
                        : { scaleY: progressScaleY, transformOrigin: 'top' }
                    }
                    className={`h-full w-full ${
                      isWhiteLight
                        ? 'bg-gradient-to-b from-red-600 to-amber-500'
                        : 'bg-gradient-to-b from-amber-400 to-red-500'
                    }`}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE / TABLET ADAPTIVE SPOTLIGHT SHOWCASE (< lg) */}
      <div
        className={`relative overflow-hidden border-b px-4 py-10 sm:px-6 lg:hidden ${
          isWhiteLight ? 'border-zinc-200 bg-[#F6F5F0]' : 'border-white/10 bg-[#070709]'
        }`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-10 mx-auto h-72 w-72 rounded-full blur-3xl"
          style={{
            background: isWhiteLight
              ? 'radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(245,158,11,0.18) 55%, transparent 78%)'
              : 'radial-gradient(circle, rgba(255,255,255,0.14) 0%, rgba(245,158,11,0.22) 52%, transparent 78%)',
          }}
        />

        <div className="relative z-10 mx-auto max-w-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span
              className={`text-xs font-semibold tracking-wider uppercase ${
                isWhiteLight ? 'text-amber-700' : 'text-amber-400'
              }`}
            >
              {labels.atelierLead}
            </span>

            {/* Mobile Studio Light Switcher */}
            <div
              role="group"
              aria-label={labels.lightLabel}
              className={`inline-flex items-center gap-1 rounded-lg border p-0.5 ${
                isWhiteLight
                  ? 'border-zinc-300 bg-white'
                  : 'border-white/15 bg-[#121218]'
              }`}
            >
              <button
                type="button"
                onClick={() => setLightMode('dark')}
                aria-pressed={!isWhiteLight}
                className={`inline-flex min-h-8 items-center gap-1 rounded-md px-2 py-1 text-xs font-bold ${
                  !isWhiteLight ? 'bg-amber-400 text-black' : 'text-zinc-600'
                }`}
              >
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{labels.darkLight}</span>
              </button>
              <button
                type="button"
                onClick={() => setLightMode('white')}
                aria-pressed={isWhiteLight}
                className={`inline-flex min-h-8 items-center gap-1 rounded-md px-2 py-1 text-xs font-bold ${
                  isWhiteLight ? 'bg-zinc-950 text-white' : 'text-zinc-400'
                }`}
              >
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{labels.whiteLight}</span>
              </button>
            </div>
          </div>

          <div
            className={`mt-4 overflow-hidden rounded-2xl border ${
              isWhiteLight
                ? 'border-zinc-300 bg-white shadow-lg'
                : 'border-white/15 bg-[#101015] shadow-2xl'
            }`}
          >
            {/* Animated 4:3 Unobstructed Slideshow Stage */}
            <div
              className="relative aspect-[4/3] w-full overflow-hidden bg-black"
              onMouseEnter={() => setIsTouchPaused(true)}
              onMouseLeave={() => setIsTouchPaused(false)}
              onTouchStart={(e) => {
                setIsTouchPaused(true);
                touchStartX.current = e.touches[0]?.clientX ?? null;
              }}
              onTouchEnd={(e) => {
                setIsTouchPaused(false);
                const startX = touchStartX.current;
                const endX = e.changedTouches[0]?.clientX ?? null;
                touchStartX.current = null;
                if (startX === null || endX === null) return;
                const delta = endX - startX;
                if (Math.abs(delta) < 36) return;
                const moveNext = isRtl ? delta > 0 : delta < 0;
                selectMobileChapter(activeIndex + (moveNext ? 1 : -1));
              }}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={currentChapter.id}
                  initial={
                    prefersReduced ? { opacity: 0 } : { opacity: 0, x: slideOffset }
                  }
                  animate={{ opacity: 1, x: 0 }}
                  exit={
                    prefersReduced ? { opacity: 0 } : { opacity: 0, x: -slideOffset }
                  }
                  transition={
                    prefersReduced
                      ? { duration: 0.15 }
                      : { duration: 0.35, ease: [0.22, 1, 0.36, 1] }
                  }
                  className="h-full w-full"
                >
                  <motion.img
                    src={currentChapter.imageSrc}
                    alt={currentChapter.imageAlt}
                    referrerPolicy="no-referrer"
                    initial={prefersReduced ? undefined : { scale: 1 }}
                    animate={
                      !prefersReduced && isMobileAutoPlaying && !isTouchPaused
                        ? { scale: 1.05 }
                        : { scale: 1 }
                    }
                    transition={{ duration: 4.2, ease: 'linear' }}
                    className="h-full w-full object-cover object-center"
                  />
                </motion.div>
              </AnimatePresence>

              {/* Smooth Slideshow Progress Bar along Bottom Edge */}
              {!prefersReduced && isMobileAutoPlaying && !isTouchPaused && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-black/40"
                >
                  <motion.div
                    key={`${currentChapter.id}-${activeIndex}-${isMobileAutoPlaying}`}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 4.2, ease: 'linear' }}
                    style={{ transformOrigin: isRtl ? 'right' : 'left' }}
                    className="h-full w-full bg-amber-400"
                  />
                </div>
              )}
            </div>

            <div className="p-5 sm:p-6">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={currentChapter.id}
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={
                    prefersReduced
                      ? { duration: 0.15 }
                      : { duration: 0.25, ease: [0.22, 1, 0.36, 1] }
                  }
                >
                  <div className="flex items-center justify-between gap-3">
                    <p
                      className={`text-xs font-bold tracking-wider uppercase ${
                        isWhiteLight ? 'text-red-700' : 'text-amber-400'
                      }`}
                    >
                      {currentChapter.kicker}
                    </p>
                    <span className="font-mono-nums text-xs font-bold opacity-70">
                      {currentChapter.num} / {String(chapters.length).padStart(2, '0')}
                    </span>
                  </div>

                  <h1
                    className={`font-editorial mt-2 text-2xl font-semibold sm:text-3xl ${
                      isWhiteLight ? 'text-zinc-950' : 'text-white'
                    }`}
                  >
                    {currentChapter.title}
                  </h1>

                  <p
                    className={`mt-2.5 text-sm leading-relaxed ${
                      isWhiteLight ? 'text-zinc-700' : 'text-zinc-300'
                    }`}
                  >
                    {currentChapter.description}
                  </p>

                  {currentChapter.productTags && (
                    <p
                      className={`mt-3 text-xs font-semibold leading-relaxed ${
                        isWhiteLight ? 'text-zinc-800' : 'text-amber-300'
                      }`}
                    >
                      {currentChapter.productTags.join(' · ')}
                    </p>
                  )}

                  <dl
                    className={`mt-4 grid grid-cols-3 gap-2.5 border-y py-3 text-xs ${
                      isWhiteLight ? 'border-zinc-200' : 'border-white/10'
                    }`}
                  >
                    {currentChapter.metrics.map((m) => (
                      <div key={m.label}>
                        <dt className={isWhiteLight ? 'text-zinc-500' : 'text-zinc-400'}>
                          {m.label}
                        </dt>
                        <dd
                          className={`font-mono-nums mt-0.5 font-bold ${
                            isWhiteLight ? 'text-zinc-950' : 'text-white'
                          }`}
                        >
                          {m.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </motion.div>
              </AnimatePresence>

              {/* Stage Navigation Tabs + Prev/Next + Auto-Play Toggle */}
              <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1">
                {chapters.map((c, idx) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => selectMobileChapter(idx)}
                    className={`min-h-9 rounded-lg border px-2.5 py-1.5 font-mono-nums text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                      idx === activeIndex
                        ? isWhiteLight
                          ? 'border-zinc-950 bg-zinc-950 text-white'
                          : 'border-amber-400 bg-amber-400 text-black'
                        : isWhiteLight
                          ? 'border-zinc-300 bg-zinc-50 text-zinc-700'
                          : 'border-white/10 bg-white/5 text-zinc-400'
                    }`}
                  >
                    {c.num} · {c.tag}
                  </button>
                ))}
              </div>

              <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => selectMobileChapter(activeIndex - 1)}
                    aria-label={labels.prevBtn}
                    className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                      isWhiteLight
                        ? 'border-zinc-300 text-zinc-900 hover:border-zinc-900'
                        : 'border-white/15 bg-white/5 text-white hover:border-amber-400/50'
                    }`}
                  >
                    {isRtl ? (
                      <ChevronRight className="h-5 w-5" />
                    ) : (
                      <ChevronLeft className="h-5 w-5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => selectMobileChapter(activeIndex + 1)}
                    aria-label={labels.nextBtn}
                    className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                      isWhiteLight
                        ? 'border-zinc-300 text-zinc-900 hover:border-zinc-900'
                        : 'border-white/15 bg-white/5 text-white hover:border-amber-400/50'
                    }`}
                  >
                    {isRtl ? (
                      <ChevronLeft className="h-5 w-5" />
                    ) : (
                      <ChevronRight className="h-5 w-5" />
                    )}
                  </button>

                  {!prefersReduced && (
                    <button
                      type="button"
                      onClick={() => setIsMobileAutoPlaying((prev) => !prev)}
                      aria-pressed={isMobileAutoPlaying}
                      className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                        isMobileAutoPlaying
                          ? isWhiteLight
                            ? 'border-zinc-950 bg-zinc-950 text-white'
                            : 'border-amber-400/80 bg-amber-400/15 text-amber-300'
                          : isWhiteLight
                            ? 'border-zinc-300 bg-zinc-50 text-zinc-800'
                            : 'border-white/15 bg-white/5 text-zinc-300'
                      }`}
                    >
                      {isMobileAutoPlaying ? (
                        <Pause className="h-4 w-4 shrink-0" aria-hidden="true" />
                      ) : (
                        <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
                      )}
                      <span>
                        {isMobileAutoPlaying ? labels.pauseAuto : labels.autoPlay}
                      </span>
                    </button>
                  )}
                </div>

                <a
                  href={buildWhatsappUrl(lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-bold text-white whitespace-nowrap hover:bg-red-500 sm:flex-1"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{labels.orderBtn}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

interface StageCardProps {
  chapter: CraftChapter;
  index: number;
  total: number;
  isActive: boolean;
  isWhiteLight: boolean;
  progress: ReturnType<typeof useScroll>['scrollYProgress'];
  reduced: boolean;
}

function StageCard({
  chapter,
  index,
  total,
  isActive,
  isWhiteLight,
  progress,
  reduced,
}: StageCardProps) {
  const step = total > 1 ? 1 / (total - 1) : 1;
  const center = total > 1 ? index * step : 0.5;
  const isFirst = index === 0;
  const isLast = index === total - 1;

  const opacityInput =
    total <= 1
      ? [0, 1]
      : isFirst
        ? [0, step * 0.45, step * 0.72]
        : isLast
          ? [1 - step * 0.72, 1 - step * 0.45, 1]
          : [
              Math.max(0, center - step * 0.72),
              Math.max(0.01, center - step * 0.22),
              center,
              Math.min(0.99, center + step * 0.22),
              Math.min(1, center + step * 0.72),
            ];

  const opacityOutput =
    total <= 1
      ? [1, 1]
      : isFirst
        ? [1, 1, 0]
        : isLast
          ? [0, 1, 1]
          : [0, 1, 1, 1, 0];

  const motionInput =
    total <= 1
      ? [0, 1]
      : isFirst
        ? [0, step * 0.72]
        : isLast
          ? [1 - step * 0.72, 1]
          : [
              Math.max(0, center - step * 0.72),
              center,
              Math.min(1, center + step * 0.72),
            ];

  const scaleOutput =
    total <= 1 ? [1, 1] : isFirst ? [1, 0.9] : isLast ? [0.9, 1] : [0.9, 1, 0.9];
  const yOutput =
    total <= 1 ? [0, 0] : isFirst ? [0, -40] : isLast ? [40, 0] : [40, 0, -40];
  const rotateYOutput =
    total <= 1 ? [0, 0] : isFirst ? [0, -8] : isLast ? [8, 0] : [8, 0, -8];
  const rotateXOutput =
    total <= 1 ? [0, 0] : isFirst ? [0, 4] : isLast ? [-4, 0] : [-4, 0, 4];

  const opacity = useTransform(progress, opacityInput, opacityOutput);
  const scale = useTransform(progress, motionInput, scaleOutput);
  const y = useTransform(progress, motionInput, yOutput);
  const rotateY = useTransform(progress, motionInput, rotateYOutput);
  const rotateX = useTransform(progress, motionInput, rotateXOutput);

  return (
    <motion.div
      style={
        reduced
          ? { opacity: isActive ? 1 : 0 }
          : { opacity, scale, y, rotateY, rotateX }
      }
      className={`absolute inset-0 flex items-center justify-center ${
        isActive ? 'z-20 pointer-events-auto' : 'z-0 pointer-events-none'
      }`}
    >
      {/* Clean Unobstructed Studio Frame */}
      <div
        className={`relative h-full w-full overflow-hidden rounded-2xl border transition-shadow duration-300 ${
          isWhiteLight
            ? 'border-zinc-300 bg-white shadow-[0_28px_80px_rgba(0,0,0,0.16)]'
            : 'border-white/20 bg-[#101014] shadow-[0_30px_90px_rgba(0,0,0,0.85)]'
        }`}
      >
        <img
          src={chapter.imageSrc}
          alt={chapter.imageAlt}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center"
        />
      </div>
    </motion.div>
  );
}

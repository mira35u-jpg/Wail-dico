import {
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Moon,
  Pause,
  Play,
  Sun,
} from 'lucide-react';
import {
  lazy,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useSiteData } from '../context/SiteDataContext';
import { type PortfolioCategory } from '../data/portfolioData';
import { type Language } from '../i18n/translations';
import { type PageId } from '../navigation';

import cncRouterImg from '../assets/images/white_cnc_workshop_1796649065959.webp';
import designers3dImg from '../assets/images/algerian_3d_design_studio_1796648681883.webp';
import uvPrinterImg from '../assets/images/white_uv_printer_hall_1796649066254.webp';
import shelvesWorkersImg from '../assets/images/white_assembly_craftsmen_1796649067281.webp';
import decorInstallImg from '../assets/images/algerian_decor_installation_1796648684140.webp';
import workshopHeroImg from '../assets/images/white_factory_mass_displays_1796649071116.webp';

interface ExpressiveScrollShowcaseProps {
  onNavigate: (page: PageId, category?: PortfolioCategory) => void;
  lang: Language;
}

export type StudioLightMode = 'dark' | 'white';

export interface CraftChapter {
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

function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(min-width: 1024px)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isDesktop;
}

const DesktopCraftShowcase = lazy(() => import('./DesktopCraftShowcase'));

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

export function ExpressiveScrollShowcase({
  onNavigate,
  lang,
}: ExpressiveScrollShowcaseProps) {
  const { contact, totalWorksCount, categoryCounts, buildWhatsappUrl } = useSiteData();
  const prefersReduced = usePrefersReducedMotion();
  const isDesktop = useIsDesktop();
  const [lightMode, setLightMode] = useState<StudioLightMode>('dark');
  const isRtl = lang === 'ar';
  const labels = UI_LABELS[lang];

  const chapters = useMemo(
    () => buildCraftChapters(lang, totalWorksCount, categoryCounts),
    [lang, totalWorksCount, categoryCounts],
  );

  const isWhiteLight = lightMode === 'white';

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
      {isDesktop ? (
        <Suspense
          fallback={
            <div
              className={`min-h-[82vh] w-full ${
                isWhiteLight ? 'bg-[#F6F5F0]' : 'bg-[#070709]'
              }`}
            />
          }
        >
          <DesktopCraftShowcase
            chapters={chapters}
            labels={labels}
            lang={lang}
            isRtl={isRtl}
            isWhiteLight={isWhiteLight}
            prefersReduced={prefersReduced}
            setLightMode={setLightMode}
            buildWhatsappUrl={buildWhatsappUrl}
            onNavigate={onNavigate}
          />
        </Suspense>
      ) : (
        <MobileShowcaseView
          chapters={chapters}
          labels={labels}
          lang={lang}
          isRtl={isRtl}
          isWhiteLight={isWhiteLight}
          prefersReduced={prefersReduced}
          setLightMode={setLightMode}
          buildWhatsappUrl={buildWhatsappUrl}
        />
      )}
    </section>
  );
}

export interface SharedShowcaseViewProps {
  chapters: CraftChapter[];
  labels: (typeof UI_LABELS)[Language];
  lang: Language;
  isRtl: boolean;
  isWhiteLight: boolean;
  prefersReduced: boolean;
  setLightMode: (mode: StudioLightMode) => void;
  buildWhatsappUrl: (lang: Language, customMessage?: string) => string;
}

function MobileShowcaseView({
  chapters,
  labels,
  lang,
  isRtl,
  isWhiteLight,
  prefersReduced,
  setLightMode,
  buildWhatsappUrl,
}: SharedShowcaseViewProps) {
  const touchStartX = useRef<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [isPausedByTouch, setIsPausedByTouch] = useState(false);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (prefersReduced || !isAutoPlaying || isPausedByTouch) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % chapters.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [prefersReduced, isAutoPlaying, isPausedByTouch, chapters.length]);

  const currentChapter = chapters[activeIndex] ?? chapters[0];

  const selectChapter = (nextIdx: number) => {
    setActiveIndex((nextIdx + chapters.length) % chapters.length);
  };

  return (
    <div
      className={`relative overflow-hidden border-b px-4 py-8 sm:px-6 ${
        isWhiteLight ? 'border-zinc-200 bg-[#F6F5F0]' : 'border-white/10 bg-[#070709]'
      }`}
      style={{
        backgroundImage: isWhiteLight
          ? 'radial-gradient(circle at 50% 18%, rgba(245,158,11,0.12) 0%, transparent 62%)'
          : 'radial-gradient(circle at 50% 18%, rgba(245,158,11,0.16) 0%, transparent 62%)',
      }}
    >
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
              : 'border-white/15 bg-[#101015] shadow-xl'
          }`}
        >
          {/* Single lightweight 4:3 Image with CSS fade & progress bar */}
          <div
            className="relative aspect-[4/3] w-full overflow-hidden bg-black"
            onTouchStart={(e) => {
              setIsPausedByTouch(true);
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              setIsPausedByTouch(false);
              const startX = touchStartX.current;
              const endX = e.changedTouches[0]?.clientX ?? null;
              touchStartX.current = null;
              if (startX === null || endX === null) return;
              const delta = endX - startX;
              if (Math.abs(delta) < 36) return;
              const moveNext = isRtl ? delta > 0 : delta < 0;
              selectChapter(activeIndex + (moveNext ? 1 : -1));
            }}
          >
            {!imgErrors[currentChapter.id] ? (
              <img
                key={currentChapter.id}
                src={currentChapter.imageSrc}
                alt={currentChapter.imageAlt}
                width={1200}
                height={896}
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() =>
                  setImgErrors((prev) => ({ ...prev, [currentChapter.id]: true }))
                }
                className="h-full w-full object-cover object-center motion-safe:animate-[wailFadeIn_260ms_ease-out]"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-[#0C0C10] p-6 text-center">
                <span className="font-mono-nums text-4xl font-bold text-amber-400">
                  {currentChapter.num}
                </span>
                <p className="mt-2 text-xs font-bold tracking-wider text-zinc-400 uppercase">
                  {currentChapter.tag}
                </p>
              </div>
            )}

            {!prefersReduced && isAutoPlaying && !isPausedByTouch && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-black/40"
              >
                <div
                  key={`${currentChapter.id}-${activeIndex}`}
                  className="h-full w-full bg-amber-400 animate-[wailProgressBar_4200ms_linear_forwards]"
                  style={{ transformOrigin: isRtl ? 'right' : 'left' }}
                />
              </div>
            )}
          </div>

          <div className="p-5 sm:p-6">
            <div
              key={currentChapter.id}
              className="motion-safe:animate-[wailFadeIn_240ms_ease-out]"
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
            </div>

            {/* Stage Navigation Tabs */}
            <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1">
              {chapters.map((c, idx) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => selectChapter(idx)}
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
                  onClick={() => selectChapter(activeIndex - 1)}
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
                  onClick={() => selectChapter(activeIndex + 1)}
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
                    onClick={() => setIsAutoPlaying((prev) => !prev)}
                    aria-pressed={isAutoPlaying}
                    className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                      isAutoPlaying
                        ? isWhiteLight
                          ? 'border-zinc-950 bg-zinc-950 text-white'
                          : 'border-amber-400/80 bg-amber-400/15 text-amber-300'
                        : isWhiteLight
                          ? 'border-zinc-300 bg-zinc-50 text-zinc-800'
                          : 'border-white/15 bg-white/5 text-zinc-300'
                    }`}
                  >
                    {isAutoPlaying ? (
                      <Pause className="h-4 w-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
                    )}
                    <span>{isAutoPlaying ? labels.pauseAuto : labels.autoPlay}</span>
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
  );
}


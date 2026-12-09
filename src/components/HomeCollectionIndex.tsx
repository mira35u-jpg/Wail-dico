import { ArrowLeft, ArrowRight, MessageCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSiteData } from '../context/SiteDataContext';
import type { PortfolioCategory } from '../data/portfolioData';
import { type Language, UI_COPY } from '../i18n/translations';
import { PAGE_HASHES, type PageId } from '../navigation';
import { DisplayBlueprintSvg } from './DisplayBlueprintSvg';

interface HomeCollectionIndexProps {
  onNavigate: (page: PageId, category?: PortfolioCategory) => void;
  lang: Language;
}

const FLAGSHIP_IDS = [
  'boldx-mancare-showroom',
  'fresh-wind-bottle',
  'nissou-chocolaterie',
  'promotor-g12',
];

const STATEMENT_COPY: Record<
  Language,
  {
    kicker: string;
    headline: string;
    body: string;
    cta: string;
    featuredHeading: string;
    categoriesHeading: string;
    orderSimilar: string;
    columnsTitle: string;
    columns: {
      heading: string;
      rows: { label: string; spec: string }[];
    }[];
  }
> = {
  fr: {
    kicker: 'Nos réalisations clients',
    headline: 'Après l’atelier : nos présentoirs installés sur le terrain.',
    body: 'Découvrez les réalisations concrètes livrées à nos clients partout en Algérie : présentoirs PLV sur mesure, vitrines de magasins, décors muraux 3D pour écoles et stands d’exposition.',
    cta: 'Ouvrir toute la galerie',
    featuredHeading: 'Modèles phares fabriqués en atelier',
    categoriesHeading: 'Nos 6 gammes de produits & projets réalisés',
    orderSimilar: 'Modèle similaire',
    columnsTitle: 'Spécifications & Capacités d’Atelier',
    columns: [
      {
        heading: 'Présentoirs Retail & PLV',
        rows: [
          { label: 'Colonnes Silhouettes (Flacons & Boîtes)', spec: '4 – 5 niveaux' },
          { label: 'Vitrines Showroom Rétroéclairées LED', spec: 'Sur mesure' },
          { label: 'Présentoirs Rotatifs 360° Cosmétique', spec: 'Base fluide' },
          { label: 'Racks Haute Charge Huiles & Bidons', spec: 'Jusqu’à 95 kg' },
        ],
      },
      {
        heading: 'Façades, Écoles & Expositions',
        rows: [
          { label: 'Habillage Façades de Magasins & Agences', spec: 'Forex / Alucobond' },
          { label: 'Décoration Murale 3D Écoles & Académies', spec: 'Relief CNC' },
          { label: 'Stands Modulaires Foires & Salons', spec: 'Démontable' },
          { label: 'Signalétique & Enseignes Intérieures', spec: 'Découpe Laser' },
        ],
      },
      {
        heading: 'Ingénierie & Finitions Atelier',
        rows: [
          { label: 'Panneaux Forex PVC Haute Densité', spec: '5 mm – 18 mm' },
          { label: 'Impression UV Directe Anti-Humidité', spec: 'HD durable' },
          { label: 'Aperçu 3D CAD avant lancement série', spec: '24h – 72h' },
          { label: 'Expédition Protégée & Flat-Pack', spec: '58 Wilayas' },
        ],
      },
    ],
  },
  ar: {
    kicker: 'الأعمال المنفذة لعملائنا',
    headline: 'بعد الورشة والتصنيع: حوامل العرض المنفذة في الميدان.',
    body: 'تصفح مشاريعنا الحقيقية المنجزة للعلامات التجارية والمحلات عبر ولايات الجزائر: حوامل عرض مقصوصة بدقة، تغليف واجهات، ديكورات جدارية 3D للمدارس وأجنحة المعارض.',
    cta: 'تصفح المعرض الكامل',
    featuredHeading: 'نماذج مميزة منفذة من ورشتنا',
    categoriesHeading: 'الـ 6 منتجات وقطاعات التي نعمل فيها',
    orderSimilar: 'اطلب مثله',
    columnsTitle: 'فهرس التخصصات ومواصفات الورشة',
    columns: [
      {
        heading: 'حوامل العرض الإعلانية (PLV)',
        rows: [
          { label: 'حوامل مقصوصة على شكل قارورة أو علبة', spec: '4 – 5 رفوف' },
          { label: 'واجهات Showroom بإضاءة LED مدمجة', spec: 'حسب الطلب' },
          { label: 'حوامل عمودية دوّارة 360° لمستحضرات التجميل', spec: 'قاعدة سلسة' },
          { label: 'رفوف ثقيلة للزيوت والبخاخات والمنظفات', spec: 'حتى 95 كغ' },
        ],
      },
      {
        heading: 'واجهات المحلات، المدارس والمعارض',
        rows: [
          { label: 'تغليف واجهات المحلات والوكالات السياحية', spec: 'فوركس / أليكوبوند' },
          { label: 'جداريات 3D للمدارس ومراكز التدريب', spec: 'قص بارز CNC' },
          { label: 'أجنحة عرض معيارية للمعارض والصالونات', spec: 'سهلة التركيب' },
          { label: 'لافتات ولوحات تعريفية داخلية', spec: 'قص ليزري' },
        ],
      },
      {
        heading: 'الجودة الهندسية والتسليم',
        rows: [
          { label: 'ألواح فوركس PVC عالية الكثافة', spec: '5 – 18 مم' },
          { label: 'طباعة UV مباشرة مقاومة للخدش والماء', spec: 'ألوان ثابتة' },
          { label: 'معاينة مجسمة 3D قبل بدء التصنيع', spec: '24 – 72 ساعة' },
          { label: 'تغليف محكم وشحن نحو كامل الوطن', spec: '58 ولاية' },
        ],
      },
    ],
  },
  en: {
    kicker: 'Real Client Installations',
    headline: 'From our workshop floor to real retail stores.',
    body: 'Explore finished displays built and delivered for Algerian brands: custom bottle-cut POS stands, illuminated showroom towers, shopfront wraps, 3D school murals, and exhibition booths.',
    cta: 'Open Full Gallery',
    featuredHeading: 'Flagship builds crafted in our workshop',
    categoriesHeading: 'Our 6 manufactured product categories',
    orderSimilar: 'Order Similar',
    columnsTitle: 'Workshop Capabilities & Spec Index',
    columns: [
      {
        heading: 'Retail & POS Displays',
        rows: [
          { label: 'Custom Bottle & Box Silhouette Racks', spec: '4 – 5 tiers' },
          { label: 'LED-Illuminated Showroom Displays', spec: 'Bespoke' },
          { label: '360° Rotating Cosmetic Towers', spec: 'Smooth swivel' },
          { label: 'Heavy-Duty Oil & Spray Racks', spec: 'Up to 95 kg' },
        ],
      },
      {
        heading: 'Storefronts, Academies & Expos',
        rows: [
          { label: 'Shopfront & Travel Agency Facade Cladding', spec: 'Forex / Composite' },
          { label: '3D Relief Murals for Schools & Academies', spec: 'CNC Relief' },
          { label: 'Modular Trade Show & Expo Booths', spec: 'Portable' },
          { label: 'Interior Dimensional Signage & Logos', spec: 'Laser Cut' },
        ],
      },
      {
        heading: 'Engineering & Delivery',
        rows: [
          { label: 'High-Density Forex PVC Structural Boards', spec: '5mm – 18mm' },
          { label: 'Direct Moisture-Resistant UV Printing', spec: 'Vivid HD' },
          { label: 'Full 3D CAD Proof Prior to Production', spec: '24h – 72h' },
          { label: 'Reinforced Crating & Flat-Pack Shipping', spec: '58 Wilayas' },
        ],
      },
    ],
  },
};

const CATEGORY_ORDER: PortfolioCategory[] = [
  'perfumes',
  'food',
  'automotive',
  'pharma',
  'facades',
  'exhibitions',
];

export function HomeCollectionIndex({
  onNavigate,
  lang,
}: HomeCollectionIndexProps) {
  const {
    getLocalizedPortfolio,
    buildWhatsappUrl,
    totalWorksCount,
    categoryCounts,
  } = useSiteData();
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const copy = STATEMENT_COPY[lang];
  const tp = UI_COPY[lang].portfolio;
  const isRtl = lang === 'ar';

  const items = useMemo(
    () => getLocalizedPortfolio(lang),
    [getLocalizedPortfolio, lang],
  );

  const flagshipItems = useMemo(
    () =>
      FLAGSHIP_IDS.map((id) => items.find((item) => item.id === id)).filter(
        (item): item is NonNullable<typeof item> => Boolean(item),
      ),
    [items],
  );

  const categoryCards = useMemo(
    () =>
      CATEGORY_ORDER.map((category) => {
        const match = items.find((i) => i.category === category);
        return {
          category,
          label: match?.categoryLabel ?? category,
          imageSrc: match?.imageSrc ?? items[0]?.imageSrc ?? '',
          brandLabel: match?.brandLabel ?? 'WAIL DICO',
          shelvesCount: match?.shelvesCount ?? 4,
          shapeStyle: match?.shapeStyle ?? ('arch' as const),
          accentColor: match?.accentColor ?? '#D97706',
          count: categoryCounts[category] ?? 0,
        };
      }),
    [items, categoryCounts],
  );

  const markImgError = (key: string) => {
    setImgErrors((prev) => ({ ...prev, [key]: true }));
  };

  return (
    <section
      id="client-works"
      className="border-t border-white/10 bg-[#070709] text-[#F5F3EE]"
    >
      {/* Part 1: Transition Header into Real Client Works */}
      <div
        className="border-b border-white/10 py-16 sm:py-24"
        style={{
          background:
            'radial-gradient(ellipse at 25% 50%, rgba(245,158,11,0.12) 0%, rgba(18,16,12,0.7) 45%, #070709 100%)',
        }}
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-end gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-widest text-amber-400 uppercase">
              {copy.kicker}
            </p>
            <h2
              className="font-editorial mt-4 font-semibold tracking-tight text-white leading-[1.08]"
              style={{
                fontSize: 'clamp(2.2rem, 4vw, 3.8rem)',
                textWrap: 'balance',
              }}
            >
              {copy.headline}
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">
              {copy.body}
            </p>
            <div className="mt-7">
              <a
                href={PAGE_HASHES.works}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('works');
                }}
                className="inline-flex min-h-12 items-center gap-2.5 rounded-lg border border-amber-400/40 bg-amber-500/10 px-6 py-3 text-sm font-bold text-amber-300 whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-amber-400 hover:bg-amber-400 hover:text-black focus-visible:outline-2 focus-visible:outline-amber-400"
              >
                <span>
                  {copy.cta} ({totalWorksCount})
                </span>
                {isRtl ? (
                  <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Part 2: Flagship Real Display Stands (Client Works) */}
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h3 className="font-editorial text-2xl font-semibold text-white sm:text-3xl">
            {copy.featuredHeading}
          </h3>
          <a
            href={PAGE_HASHES.works}
            onClick={(e) => {
              e.preventDefault();
              onNavigate('works');
            }}
            className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-amber-400 uppercase transition-colors hover:text-amber-300"
          >
            <span>
              {copy.cta} ({totalWorksCount})
            </span>
            {isRtl ? (
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
          </a>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {flagshipItems.map((item) => (
            <article
              key={item.id}
              className="group flex flex-col justify-between overflow-hidden rounded-xl border border-white/10 bg-[#101015] transition-colors hover:border-amber-400/50"
            >
              <div>
                <a
                  href={PAGE_HASHES.works}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('works', item.category);
                  }}
                  className="block aspect-[3/4] w-full overflow-hidden border-b border-white/10 bg-black"
                >
                  {!imgErrors[item.id] && item.imageSrc ? (
                    <img
                      src={item.imageSrc}
                      alt={item.title}
                      width={600}
                      height={800}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() => markImgError(item.id)}
                      className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#0C0C10] p-3">
                      <DisplayBlueprintSvg
                        brandLabel={item.brandLabel}
                        shelvesCount={item.shelvesCount}
                        shapeStyle={item.shapeStyle}
                        accentColor={item.accentColor}
                        compact
                        lang={lang}
                      />
                    </div>
                  )}
                </a>
                <div className="p-5">
                  <div className="flex items-center gap-2 text-xs font-medium text-zinc-400">
                    <span className="text-amber-400">{item.brandLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-nums">{item.dimensions}</span>
                  </div>
                  <h4 className="mt-2 font-display text-base font-bold text-white">
                    {item.title}
                  </h4>
                </div>
              </div>

              <div className="border-t border-white/10 px-5 py-3.5">
                <a
                  href={buildWhatsappUrl(
                    lang,
                    tp.waTemplate(item.title, item.dimensions),
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400 transition-colors hover:text-amber-300"
                >
                  <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{copy.orderSimilar}</span>
                </a>
              </div>
            </article>
          ))}
        </div>

        {/* Part 3: 6 Product Lines & Exact Counts */}
        <div className="mt-16 border-t border-white/10 pt-12">
          <h3 className="font-editorial mb-6 text-2xl font-semibold text-white sm:text-3xl">
            {copy.categoriesHeading}
          </h3>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {categoryCards.map((card) => (
              <button
                key={card.category}
                type="button"
                onClick={() => onNavigate('works', card.category)}
                className="group overflow-hidden rounded-xl border border-white/10 bg-[#111116] text-start transition-colors duration-150 hover:border-amber-400/50 focus-visible:outline-2 focus-visible:outline-amber-400"
              >
                <div className="aspect-[4/3] w-full overflow-hidden border-b border-white/10 bg-black">
                  {!imgErrors[`cat-${card.category}`] && card.imageSrc ? (
                    <img
                      src={card.imageSrc}
                      alt={card.label}
                      width={600}
                      height={450}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() => markImgError(`cat-${card.category}`)}
                      className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#0C0C10] p-2">
                      <DisplayBlueprintSvg
                        brandLabel={card.brandLabel}
                        shelvesCount={card.shelvesCount}
                        shapeStyle={card.shapeStyle}
                        accentColor={card.accentColor}
                        compact
                        lang={lang}
                      />
                    </div>
                  )}
                </div>
                <div className="p-3.5">
                  <p className="truncate text-xs font-bold text-white group-hover:text-amber-300">
                    {card.label}
                  </p>
                  <p className="font-mono-nums mt-1 text-[11px] text-amber-400/90">
                    {card.count}{' '}
                    {tp.allTab === 'All'
                      ? 'builds'
                      : tp.allTab === 'Tout'
                        ? 'projets'
                        : 'نموذج'}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Part 4: Multi-column Spec Index */}
        <div className="mt-16 border-t border-white/10 pt-12">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <h3 className="font-editorial text-2xl font-semibold text-white sm:text-3xl">
              {copy.columnsTitle}
            </h3>
            <a
              href={PAGE_HASHES.process}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('process');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-amber-400 uppercase transition-colors hover:text-amber-300"
            >
              <span>{UI_COPY[lang].nav.cta}</span>
              {isRtl ? (
                <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              )}
            </a>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {copy.columns.map((col) => (
              <div
                key={col.heading}
                className="rounded-xl border border-white/10 bg-[#101014] p-6"
              >
                <h4 className="border-b border-white/10 pb-3 text-xs font-bold tracking-wider text-amber-400 uppercase">
                  {col.heading}
                </h4>
                <ul className="mt-4 divide-y divide-white/5 text-sm">
                  {col.rows.map((row) => (
                    <li
                      key={row.label}
                      className="flex items-baseline justify-between gap-4 py-3"
                    >
                      <span className="text-zinc-200">{row.label}</span>
                      <span className="font-mono-nums shrink-0 text-xs font-semibold text-zinc-400">
                        {row.spec}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

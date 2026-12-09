import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Film,
  LayoutGrid,
  MessageCircle,
  Pause,
  Play,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSiteData } from '../context/SiteDataContext';
import {
  type PortfolioCategory,
  type PortfolioItem,
} from '../data/portfolioData';
import { type Language, UI_COPY } from '../i18n/translations';
import { DisplayBlueprintSvg } from './DisplayBlueprintSvg';
import { TikTokIcon } from './TikTokIcon';

interface PortfolioSectionProps {
  lang: Language;
  initialCategory?: 'all' | PortfolioCategory;
  onCategoryChange?: (cat: 'all' | PortfolioCategory) => void;
}

type CategoryFilter = 'all' | PortfolioCategory;
type ViewMode = 'grid' | 'carousel' | 'videos';

const PAGE_SIZE = 12;

const LOAD_MORE_LABEL: Record<Language, string> = {
  ar: 'عرض المزيد من الأعمال',
  fr: 'Afficher plus de réalisations',
  en: 'Load more works',
};

export function PortfolioSection({
  lang,
  initialCategory = 'all',
  onCategoryChange,
}: PortfolioSectionProps) {
  const [activeCategory, setActiveCategory] =
    useState<CategoryFilter>(initialCategory);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setActiveCategory(initialCategory);
    setVisibleCount(PAGE_SIZE);
  }, [initialCategory]);

  const handleSelectCategory = (cat: CategoryFilter) => {
    setActiveCategory(cat);
    setVisibleCount(PAGE_SIZE);
    onCategoryChange?.(cat);
  };

  const {
    contact,
    catalogLoaded,
    ensureCatalogLoaded,
    getLocalizedPortfolio,
    getLocalizedVideos,
  } = useSiteData();

  useEffect(() => {
    void ensureCatalogLoaded();
  }, [ensureCatalogLoaded]);

  const t = UI_COPY[lang].portfolio;
  const isRtl = lang === 'ar';

  const items = useMemo(
    () => getLocalizedPortfolio(lang),
    [getLocalizedPortfolio, lang],
  );
  const videos = useMemo(
    () => getLocalizedVideos(lang),
    [getLocalizedVideos, lang],
  );

  const categoryTabs: { key: CategoryFilter; label: string }[] = useMemo(
    () => [
      { key: 'all', label: `${t.allTab} (${items.length})` },
      {
        key: 'food',
        label: `${t.catFood} (${items.filter((i) => i.category === 'food').length})`,
      },
      {
        key: 'perfumes',
        label: `${t.catPerfumes} (${items.filter((i) => i.category === 'perfumes').length})`,
      },
      {
        key: 'pharma',
        label: `${t.catPharma} (${items.filter((i) => i.category === 'pharma').length})`,
      },
      {
        key: 'automotive',
        label: `${t.catAuto} (${items.filter((i) => i.category === 'automotive').length})`,
      },
      {
        key: 'facades',
        label: `${t.catFacades} (${items.filter((i) => i.category === 'facades').length})`,
      },
      {
        key: 'exhibitions',
        label: `${t.catExhibitions} (${items.filter((i) => i.category === 'exhibitions').length})`,
      },
    ],
    [items, t],
  );

  const filteredItems = useMemo(
    () =>
      activeCategory === 'all'
        ? items
        : items.filter((item) => item.category === activeCategory),
    [activeCategory, items],
  );

  const visibleGridItems = useMemo(
    () => filteredItems.slice(0, visibleCount),
    [filteredItems, visibleCount],
  );
  const hasMoreGridItems = visibleCount < filteredItems.length;

  const safeCarouselIndex =
    filteredItems.length > 0 ? carouselIndex % filteredItems.length : 0;
  const activeSlide = filteredItems[safeCarouselIndex] ?? items[0];

  const selectedItem =
    selectedItemId !== null
      ? items.find((i) => i.id === selectedItemId) ?? null
      : null;

  useEffect(() => {
    setCarouselIndex(0);
  }, [activeCategory]);

  useEffect(() => {
    if (viewMode !== 'carousel' || !isAutoPlaying || filteredItems.length <= 1) {
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      return;
    }

    const timer = window.setInterval(() => {
      setCarouselIndex((prev) => (prev + 1) % filteredItems.length);
    }, 4500);

    return () => window.clearInterval(timer);
  }, [viewMode, isAutoPlaying, filteredItems.length]);

  useEffect(() => {
    if (!selectedItemId) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedItemId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedItemId]);

  const markImgError = (id: string) => {
    setImgErrors((prev) => ({ ...prev, [id]: true }));
  };

  const buildWhatsAppLink = (item: PortfolioItem) => {
    const message = t.waTemplate(item.title, item.dimensions);
    return `https://wa.me/${contact.whatsappRaw}?text=${encodeURIComponent(message)}`;
  };

  const buildVideoWhatsAppLink = (title: string) => {
    const message = t.waVideoTemplate(title);
    return `https://wa.me/${contact.whatsappRaw}?text=${encodeURIComponent(message)}`;
  };

  return (
    <section id="portfolio" className="bg-[#070709] py-16 text-[#F5F3EE] sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-wider text-amber-400 uppercase">
              {t.kicker}
            </p>
            <h1
              className="font-editorial mt-3 text-3xl font-semibold tracking-tight text-white sm:text-5xl"
              style={{ textWrap: 'balance' }}
            >
              {t.title}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
              {t.subtitle}
            </p>
          </div>

          {/* Interactive View Switcher (Grid vs Carousel vs Videos) */}
          <div
            role="group"
            aria-label={t.gridBtn}
            className="inline-flex w-fit flex-wrap items-center gap-1 rounded-lg border border-white/10 bg-[#101015] p-1"
          >
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex min-h-10 items-center gap-2 rounded-md px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                viewMode === 'grid'
                  ? 'bg-amber-400 text-black'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              <span>{t.gridBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('carousel')}
              className={`inline-flex min-h-10 items-center gap-2 rounded-md px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                viewMode === 'carousel'
                  ? 'bg-amber-400 text-black'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>{t.carouselBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('videos')}
              className={`inline-flex min-h-10 items-center gap-2 rounded-md px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                viewMode === 'videos'
                  ? 'bg-red-600 text-white'
                  : 'text-zinc-300 hover:text-white'
              }`}
            >
              <Film className="h-4 w-4" aria-hidden="true" />
              <span>
                {t.videosBtn} ({videos.length})
              </span>
            </button>
          </div>
        </div>

        {/* Category Filter Tabs (shown for photos) */}
        {viewMode !== 'videos' && (
          <div
            role="tablist"
            aria-label={t.allTab}
            className="mt-6 flex flex-wrap items-center gap-2"
          >
            {categoryTabs.map((tab) => {
              const isActive = activeCategory === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectCategory(tab.key)}
                  className={`min-h-10 rounded-lg border px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-amber-400 ${
                    isActive
                      ? 'border-amber-400 bg-amber-400 text-black'
                      : 'border-white/10 bg-[#101015] text-zinc-300 hover:border-white/25 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Mode 1: Grid Showcase (paginated to keep mobile decoder RAM low) */}
        {!catalogLoaded && (
          <p className="mt-4 text-xs font-medium text-amber-300/80">
            {lang === 'ar'
              ? 'جاري تحميل كامل أرشيف الأعمال...'
              : lang === 'fr'
                ? 'Chargement complet du catalogue...'
                : 'Loading full catalog...'}
          </p>
        )}
        {viewMode === 'grid' && (
          <>
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visibleGridItems.map((item) => {
                const hasImgError = Boolean(imgErrors[item.id]);
                return (
                  <article
                    key={item.id}
                    className="group flex flex-col justify-between overflow-hidden rounded-xl border border-white/10 bg-[#101015] transition-colors duration-150 hover:border-amber-400/40"
                  >
                    <div>
                      <div
                        className={`relative w-full overflow-hidden border-b border-white/10 bg-black ${
                          activeCategory === 'facades' || activeCategory === 'exhibitions'
                            ? 'aspect-[4/3]'
                            : 'aspect-[3/4]'
                        }`}
                      >
                        {!hasImgError && item.imageSrc ? (
                          <img
                            src={item.imageSrc}
                            alt={item.title}
                            width={600}
                            height={
                              activeCategory === 'facades' || activeCategory === 'exhibitions'
                                ? 450
                                : 800
                            }
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            onError={() => markImgError(item.id)}
                            className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.02]"
                          />
                        ) : (
                        <div className="flex h-full w-full items-center justify-center bg-[#0C0C10] p-4">
                          <DisplayBlueprintSvg
                            brandLabel={item.brandLabel}
                            shelvesCount={item.shelvesCount}
                            shapeStyle={item.shapeStyle}
                            accentColor={item.accentColor}
                            lang={lang}
                          />
                        </div>
                      )}
                    </div>

                    <div className="p-6">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-zinc-400">
                        <span className="text-amber-400/90">{item.categoryLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-nums">{item.dimensions}</span>
                        {item.shelvesCount > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-nums">
                              {item.shelvesCount} {t.shelvesUnit}
                            </span>
                          </>
                        )}
                      </div>

                      <h3 className="mt-2.5 font-display text-lg font-bold text-white">
                        {item.title}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-zinc-400">
                        {item.summary}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 border-t border-white/10 px-6 py-4">
                    <button
                      type="button"
                      onClick={() => setSelectedItemId(item.id)}
                      className="inline-flex min-h-10 items-center gap-2 text-sm font-bold text-zinc-100 whitespace-nowrap shrink-0 transition-colors hover:text-amber-400"
                    >
                      <Eye className="h-4 w-4" aria-hidden="true" />
                      <span>{t.inspectBtn}</span>
                    </button>

                    <a
                      href={buildWhatsAppLink(item)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-semibold text-amber-400 whitespace-nowrap shrink-0 transition-colors hover:text-amber-300"
                    >
                      {t.similarBtn}
                    </a>
                  </div>
                </article>
              );
            })}
            </div>

            {hasMoreGridItems && (
              <div className="mt-10 flex justify-center">
                <button
                  type="button"
                  onClick={() =>
                    setVisibleCount((prev) =>
                      Math.min(filteredItems.length, prev + PAGE_SIZE),
                    )
                  }
                  className="inline-flex min-h-12 items-center gap-2.5 rounded-lg border border-amber-400/50 bg-[#101015] px-6 py-3 text-sm font-bold text-amber-300 whitespace-nowrap transition-colors hover:bg-amber-400 hover:text-black focus-visible:outline-2 focus-visible:outline-amber-400"
                >
                  <span>{LOAD_MORE_LABEL[lang]}</span>
                  <span className="font-mono-nums text-xs opacity-80">
                    ({visibleGridItems.length} / {filteredItems.length})
                  </span>
                </button>
              </div>
            )}
          </>
        )}

        {/* Mode 2: Interactive Carousel Showcase */}
        {viewMode === 'carousel' && activeSlide && (
          <div className="mt-8 overflow-hidden rounded-xl border border-white/10 bg-[#101015]">
            <div className="grid grid-cols-1 lg:grid-cols-12 lg:items-stretch">
              <div className="relative flex items-center justify-center bg-black lg:col-span-6">
                {!imgErrors[activeSlide.id] ? (
                  <img
                    src={activeSlide.imageSrc}
                    alt={activeSlide.title}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => markImgError(activeSlide.id)}
                    className="max-h-[580px] w-full bg-black object-contain"
                  />
                ) : (
                  <div className="flex h-full min-h-96 w-full items-center justify-center bg-[#0B0B0F] p-6">
                    <DisplayBlueprintSvg
                      brandLabel={activeSlide.brandLabel}
                      shelvesCount={activeSlide.shelvesCount}
                      shapeStyle={activeSlide.shapeStyle}
                      accentColor={activeSlide.accentColor}
                      lang={lang}
                    />
                  </div>
                )}
              </div>

              <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6">
                <div>
                  <div className="flex items-center justify-between gap-4 text-xs font-medium text-zinc-400">
                    <span className="text-amber-400">{activeSlide.categoryLabel}</span>
                    <span className="font-mono-nums">
                      {safeCarouselIndex + 1} / {filteredItems.length}
                    </span>
                  </div>

                  <h3 className="font-editorial mt-3 text-2xl font-semibold text-white sm:text-3xl">
                    {activeSlide.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-zinc-300 sm:text-base">
                    {activeSlide.summary}
                  </p>

                  <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-white/10 py-4 text-sm">
                    <div>
                      <dt className="text-xs text-zinc-400">
                        {t.dimensionsLabel}
                      </dt>
                      <dd className="mt-1 font-mono-nums font-bold text-white">
                        {activeSlide.dimensions}
                      </dd>
                    </div>
                    {activeSlide.shelvesCount > 0 ? (
                      <div>
                        <dt className="text-xs text-zinc-400">{t.maxLoadLabel}</dt>
                        <dd className="mt-1 font-mono-nums font-bold text-amber-400">
                          {activeSlide.maxLoadKg} {t.kgUnit}
                        </dd>
                      </div>
                    ) : (
                      <div>
                        <dt className="text-xs text-zinc-400">{t.materialLabel}</dt>
                        <dd className="mt-1 font-semibold text-white">
                          {activeSlide.material}
                        </dd>
                      </div>
                    )}
                  </dl>

                  <ul className="mt-5 space-y-2 text-sm text-zinc-300">
                    {activeSlide.highlights.map((point, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 bg-amber-400"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setCarouselIndex(
                          (prev) =>
                            (prev - 1 + filteredItems.length) %
                            filteredItems.length,
                        )
                      }
                      aria-label={t.prevSlide}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition-colors hover:bg-white/10"
                    >
                      {isRtl ? (
                        <ChevronRight className="h-5 w-5" />
                      ) : (
                        <ChevronLeft className="h-5 w-5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setCarouselIndex(
                          (prev) => (prev + 1) % filteredItems.length,
                        )
                      }
                      aria-label={t.nextSlide}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition-colors hover:bg-white/10"
                    >
                      {isRtl ? (
                        <ChevronLeft className="h-5 w-5" />
                      ) : (
                        <ChevronRight className="h-5 w-5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsAutoPlaying((prev) => !prev)}
                      aria-label={isAutoPlaying ? t.pauseAuto : t.playAuto}
                      className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 text-xs font-semibold text-zinc-200 transition-colors hover:bg-white/10"
                    >
                      {isAutoPlaying ? (
                        <>
                          <Pause className="h-3.5 w-3.5" />
                          <span>{t.pauseAuto}</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5" />
                          <span>{t.playAuto}</span>
                        </>
                      )}
                    </button>
                  </div>

                  <a
                    href={buildWhatsAppLink(activeSlide)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-red-500"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>{t.orderDesignBtn}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Dedicated Videos Showcase */}
        <div
          id="videos-showcase"
          className={
            viewMode === 'videos'
              ? 'mt-8'
              : 'mt-16 border-t border-white/10 pt-14'
          }
        >
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-wider text-amber-400 uppercase">
                {t.videosKicker}
              </p>
              <h2
                className="font-editorial mt-2 text-2xl font-semibold tracking-tight text-white sm:text-4xl"
                style={{ textWrap: 'balance' }}
              >
                {t.videosTitle}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400 sm:text-base">
                {t.videosSubtitle}
              </p>
            </div>
            <a
              href={contact.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 w-fit items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm font-bold text-white whitespace-nowrap shrink-0 transition-colors hover:border-amber-400/50 hover:bg-white/10"
            >
              <TikTokIcon className="h-4 w-4 shrink-0" />
              <span>{t.videosTiktokBtn}</span>
            </a>
          </div>

          <div className="space-y-6">
            {videos.map((video) => (
              <article
                key={video.id}
                className="overflow-hidden rounded-xl border border-white/10 bg-[#101015]"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 lg:items-stretch">
                  <div className="flex items-center justify-center bg-black lg:col-span-6">
                    <video
                      controls
                      playsInline
                      preload="none"
                      poster={video.posterSrc}
                      className="max-h-[540px] w-full bg-black object-contain"
                    >
                      <source src={video.videoSrc} type="video/mp4" />
                    </video>
                  </div>

                  <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6">
                    <div>
                      <p className="text-xs font-semibold text-amber-400">
                        {video.categoryLabel}
                      </p>
                      <h3 className="font-editorial mt-2 text-2xl font-semibold text-white sm:text-3xl">
                        {video.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-zinc-300 sm:text-base">
                        {video.summary}
                      </p>

                      <ul className="mt-6 space-y-2.5 border-t border-white/10 pt-5 text-sm text-zinc-300">
                        {video.highlights.map((point, idx) => (
                          <li key={idx} className="flex items-start gap-2.5">
                            <span
                              aria-hidden="true"
                              className="mt-2 h-1.5 w-1.5 shrink-0 bg-amber-400"
                            />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-8 border-t border-white/10 pt-5">
                      <a
                        href={buildVideoWhatsAppLink(video.title)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-bold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-red-500"
                      >
                        <MessageCircle
                          className="h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{t.videosOrderBtn}</span>
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* Inspection Modal */}
      {selectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={() => setSelectedItemId(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-white/15 bg-[#111116] text-[#F5F3EE] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
              <div>
                <p className="text-xs font-medium text-amber-400">
                  {selectedItem.categoryLabel} · {selectedItem.material}
                </p>
                <h3
                  id="modal-title"
                  className="font-editorial mt-1 text-xl font-semibold text-white sm:text-2xl"
                >
                  {selectedItem.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItemId(null)}
                aria-label={t.closeBtn}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-zinc-200 transition-colors hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex justify-center bg-black p-4">
              {!imgErrors[selectedItem.id] ? (
                <img
                  src={selectedItem.imageSrc}
                  alt={selectedItem.title}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => markImgError(selectedItem.id)}
                  className="max-h-[460px] w-auto rounded-lg object-contain"
                />
              ) : (
                <div className="w-full max-w-md bg-white">
                  <DisplayBlueprintSvg
                    brandLabel={selectedItem.brandLabel}
                    shelvesCount={selectedItem.shelvesCount}
                    shapeStyle={selectedItem.shapeStyle}
                    accentColor={selectedItem.accentColor}
                    lang={lang}
                  />
                </div>
              )}
            </div>

            <div className="p-6">
              <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">
                {selectedItem.summary}
              </p>

              {selectedItem.shelvesCount > 0 ? (
                <dl className="mt-6 grid grid-cols-3 gap-4 rounded-lg border border-white/10 bg-[#0B0B0F] p-4 text-center">
                  <div>
                    <dt className="text-xs text-zinc-400">{t.dimensionsLabel}</dt>
                    <dd className="mt-1 font-mono-nums text-sm font-bold text-white">
                      {selectedItem.dimensions}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-zinc-400">{t.shelvesLabel}</dt>
                    <dd className="mt-1 font-mono-nums text-sm font-bold text-white">
                      {selectedItem.shelvesCount} {t.shelvesUnit}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-zinc-400">{t.maxLoadLabel}</dt>
                    <dd className="mt-1 font-mono-nums text-sm font-bold text-amber-400">
                      {selectedItem.maxLoadKg} {t.kgUnit}
                    </dd>
                  </div>
                </dl>
              ) : (
                <dl className="mt-6 grid grid-cols-1 gap-4 rounded-lg border border-white/10 bg-[#0B0B0F] p-4 sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-zinc-400">{t.dimensionsLabel}</dt>
                    <dd className="mt-1 font-mono-nums text-sm font-bold text-white">
                      {selectedItem.dimensions}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-zinc-400">{t.materialLabel}</dt>
                    <dd className="mt-1 text-sm font-semibold text-white">
                      {selectedItem.material}
                    </dd>
                  </div>
                </dl>
              )}

              <div className="mt-6">
                <h4 className="font-display text-sm font-bold text-white">
                  {t.specsTitle}
                </h4>
                <ul className="mt-3 space-y-2 text-sm text-zinc-300">
                  {selectedItem.highlights.map((highlight, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 bg-amber-400"
                      />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-white/10 pt-5">
                <button
                  type="button"
                  onClick={() => setSelectedItemId(null)}
                  className="min-h-11 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-zinc-200 transition-colors hover:bg-white/10"
                >
                  {t.closeBtn}
                </button>
                <a
                  href={buildWhatsAppLink(selectedItem)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-red-600 px-5 py-2 text-sm font-bold text-white transition-colors hover:bg-red-500"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>{t.modalOrderBtn}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

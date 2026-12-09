import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  MessageCircle,
  Moon,
  Pause,
  Play,
  Sun,
} from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { getLocationLabel, type PortfolioCategory } from '../data/portfolioData';
import type { Language } from '../i18n/translations';
import { PAGE_HASHES, type PageId } from '../navigation';
import type {
  CraftChapter,
  SharedShowcaseViewProps,
} from './ExpressiveScrollShowcase';

interface DesktopCraftShowcaseProps extends SharedShowcaseViewProps {
  onNavigate: (page: PageId, category?: PortfolioCategory) => void;
}

export default function DesktopCraftShowcase({
  chapters,
  labels,
  lang,
  isRtl,
  isWhiteLight,
  prefersReduced,
  setLightMode,
  buildWhatsappUrl,
  onNavigate,
}: DesktopCraftShowcaseProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDesktopAutoPlaying, setIsDesktopAutoPlaying] = useState(false);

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

  useEffect(() => {
    if (prefersReduced || !isDesktopAutoPlaying) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % chapters.length;
        scrollToChapter(next);
        return next;
      });
    }, 4200);
    return () => window.clearInterval(timer);
  }, [prefersReduced, isDesktopAutoPlaying, chapters.length, scrollToChapter]);

  const currentChapter = chapters[activeIndex] ?? chapters[0];

  return (
    <div
      ref={containerRef}
      className="relative"
      style={{ height: `${chapters.length * 85}vh` }}
    >
      <div
        className={`sticky top-16 flex h-[calc(100vh-4rem)] w-full items-center overflow-hidden transition-colors duration-300 ${
          isWhiteLight ? 'bg-[#F6F5F0]' : 'bg-[#070709]'
        }`}
        style={{
          backgroundImage: isWhiteLight
            ? 'radial-gradient(circle at 60% 50%, rgba(255,255,255,0.95) 0%, rgba(245,158,11,0.14) 36%, transparent 66%)'
            : 'radial-gradient(circle at 60% 50%, rgba(245,158,11,0.18) 0%, rgba(220,38,38,0.05) 38%, transparent 66%)',
        }}
      >
        <div className="relative z-10 mx-auto grid w-full max-w-[1440px] grid-cols-12 items-center gap-8 px-8 xl:px-12">
          {/* LEFT COLUMN */}
          <div className="col-span-5 flex flex-col justify-center">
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
                  {getLocationLabel(lang as Language)}
                </span>
              </div>
            </div>

            {/* Studio Light Switcher + Slideshow Toggle */}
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
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -8 }}
                  transition={
                    prefersReduced
                      ? { duration: 0 }
                      : { duration: 0.22, ease: 'easeOut' }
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

          {/* CENTER COLUMN */}
          <div className="col-span-5 flex items-center justify-center">
            <div className="relative aspect-[4/3] w-full max-w-[580px]">
              {chapters.map((chapter, index) => {
                if (Math.abs(index - activeIndex) > 1) return null;
                return (
                  <StageCard
                    key={chapter.id}
                    chapter={chapter}
                    index={index}
                    total={chapters.length}
                    isActive={index === activeIndex}
                    isWhiteLight={isWhiteLight}
                    progress={scrollYProgress}
                    reduced={prefersReduced}
                  />
                );
              })}
            </div>
          </div>

          {/* RIGHT COLUMN */}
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
    total <= 1 ? [1, 1] : isFirst ? [1, 0.94] : isLast ? [0.94, 1] : [0.94, 1, 0.94];
  const yOutput =
    total <= 1 ? [0, 0] : isFirst ? [0, -28] : isLast ? [28, 0] : [28, 0, -28];

  const opacity = useTransform(progress, opacityInput, opacityOutput);
  const scale = useTransform(progress, motionInput, scaleOutput);
  const y = useTransform(progress, motionInput, yOutput);

  return (
    <motion.div
      style={reduced ? { opacity: isActive ? 1 : 0 } : { opacity, scale, y }}
      className={`absolute inset-0 flex items-center justify-center ${
        isActive ? 'z-20 pointer-events-auto' : 'z-0 pointer-events-none'
      }`}
    >
      <div
        className={`relative h-full w-full overflow-hidden rounded-2xl border ${
          isWhiteLight
            ? 'border-zinc-300 bg-white shadow-2xl'
            : 'border-white/20 bg-[#101014] shadow-2xl'
        }`}
      >
        <img
          src={chapter.imageSrc}
          alt={chapter.imageAlt}
          width={1200}
          height={896}
          decoding="async"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center"
        />
      </div>
    </motion.div>
  );
}

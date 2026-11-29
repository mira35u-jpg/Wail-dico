import {
  Activity,
  BarChart3,
  Globe,
  Monitor,
  RefreshCw,
  RotateCcw,
  Smartphone,
  Tablet,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import type { Language } from '../i18n/translations';

export interface DailyAnalyticsPoint {
  date: string;
  views: number;
  unique: number;
}

export interface HourlyAnalyticsPoint {
  hour: number;
  views: number;
}

export interface AnalyticsSummary {
  liveVisitorsNow: number;
  todayViews: number;
  todayUnique: number;
  last7DaysViews: number;
  last7DaysUnique: number;
  prev7DaysViews: number;
  last30DaysViews: number;
  totalViews: number;
  totalUnique: number;
  dailySeries: DailyAnalyticsPoint[];
  hourlyToday: HourlyAnalyticsPoint[];
  pageBreakdown: { page: string; views: number }[];
  langBreakdown: Record<Language, number>;
  deviceBreakdown: { mobile: number; desktop: number; tablet: number };
}

interface VisitorAnalyticsPanelProps {
  analytics: AnalyticsSummary | null;
  loading: boolean;
  lang: Language;
  onRefresh: () => void;
  onResetAnalytics: () => Promise<void>;
}

type ChartRange = '7d' | '14d' | '30d' | 'hourly';

export function VisitorAnalyticsPanel({
  analytics,
  loading,
  lang,
  onRefresh,
  onResetAnalytics,
}: VisitorAnalyticsPanelProps) {
  const isAr = lang === 'ar';
  const [range, setRange] = useState<ChartRange>('14d');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);

  const pageLabels: Record<string, string> = isAr
    ? {
        home: 'الصفحة الرئيسية',
        works: 'معرض الأعمال',
        process: 'صمم طلبك 3D',
        faq: 'الأسئلة الشائعة',
        contact: 'اتصل بنا والخريطة',
      }
    : lang === 'fr'
      ? {
          home: 'Accueil',
          works: 'Réalisations',
          process: 'Configurateur 3D',
          faq: 'FAQ',
          contact: 'Contact & Carte',
        }
      : {
          home: 'Home',
          works: 'Portfolio',
          process: '3D Configurator',
          faq: 'FAQ',
          contact: 'Contact & Map',
        };

  if (loading && !analytics) {
    return (
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm font-semibold text-slate-500">
        {isAr ? 'جاري تحميل مخطط الزوار…' : 'Chargement des statistiques…'}
      </div>
    );
  }

  const data: AnalyticsSummary = analytics ?? {
    liveVisitorsNow: 0,
    todayViews: 0,
    todayUnique: 0,
    last7DaysViews: 0,
    last7DaysUnique: 0,
    prev7DaysViews: 0,
    last30DaysViews: 0,
    totalViews: 0,
    totalUnique: 0,
    dailySeries: [],
    hourlyToday: Array.from({ length: 24 }, (_, hour) => ({ hour, views: 0 })),
    pageBreakdown: [],
    langBreakdown: { ar: 0, fr: 0, en: 0 },
    deviceBreakdown: { mobile: 0, desktop: 0, tablet: 0 },
  };

  // Build chart data according to active range
  const dailySliceCount = range === '7d' ? 7 : range === '14d' ? 14 : 30;
  const chartItems: { label: string; fullLabel: string; views: number; unique: number }[] =
    range === 'hourly'
      ? data.hourlyToday.map((pt) => ({
          label: `${String(pt.hour).padStart(2, '0')}`,
          fullLabel: `${String(pt.hour).padStart(2, '0')}:00 — ${String(pt.hour).padStart(2, '0')}:59`,
          views: pt.views,
          unique: pt.views,
        }))
      : data.dailySeries.slice(-dailySliceCount).map((pt) => {
          const [, month, day] = pt.date.split('-');
          return {
            label: `${day}/${month}`,
            fullLabel: pt.date,
            views: pt.views,
            unique: pt.unique,
          };
        });

  const maxVal = Math.max(4, ...chartItems.map((d) => Math.max(d.views, d.unique)));
  const yTicks = [0, Math.round(maxVal * 0.25), Math.round(maxVal * 0.5), Math.round(maxVal * 0.75), maxVal];

  // SVG chart dimensions
  const svgW = 760;
  const svgH = 270;
  const padL = 42;
  const padR = 16;
  const padT = 18;
  const padB = 34;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const stepW = chartItems.length > 0 ? plotW / chartItems.length : plotW;
  const barW = Math.max(4, Math.min(22, stepW * 0.48));

  const pointsLine = chartItems
    .map((item, idx) => {
      const cx = padL + idx * stepW + stepW / 2;
      const cy = padT + plotH - (item.views / maxVal) * plotH;
      return `${cx.toFixed(1)},${cy.toFixed(1)}`;
    })
    .join(' ');

  const areaPath =
    chartItems.length > 0
      ? `M ${(padL + stepW / 2).toFixed(1)},${(padT + plotH).toFixed(1)} ` +
        chartItems
          .map((item, idx) => {
            const cx = padL + idx * stepW + stepW / 2;
            const cy = padT + plotH - (item.views / maxVal) * plotH;
            return `L ${cx.toFixed(1)},${cy.toFixed(1)}`;
          })
          .join(' ') +
        ` L ${(padL + (chartItems.length - 1) * stepW + stepW / 2).toFixed(1)},${(padT + plotH).toFixed(1)} Z`
      : '';

  const growthPct =
    data.prev7DaysViews > 0
      ? Math.round(((data.last7DaysViews - data.prev7DaysViews) / data.prev7DaysViews) * 100)
      : data.last7DaysViews > 0
        ? 100
        : 0;

  const totalPageViewsSum = Math.max(
    1,
    data.pageBreakdown.reduce((acc, p) => acc + p.views, 0),
  );
  const totalLangSum = Math.max(
    1,
    data.langBreakdown.ar + data.langBreakdown.fr + data.langBreakdown.en,
  );
  const totalDeviceSum = Math.max(
    1,
    data.deviceBreakdown.mobile +
      data.deviceBreakdown.desktop +
      data.deviceBreakdown.tablet,
  );

  const activePoint =
    hoveredIdx !== null && chartItems[hoveredIdx] ? chartItems[hoveredIdx] : null;

  const handleConfirmReset = async () => {
    setResetting(true);
    try {
      await onResetAnalytics();
      setConfirmReset(false);
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="mt-6 space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <BarChart3 className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-extrabold text-slate-950 sm:text-xl">
              {isAr ? 'مخطط الزوار واكتشاف التفاعل' : 'Statistiques & Trafic du site'}
            </h2>
            <p className="text-xs text-slate-600">
              {isAr
                ? 'إحصائيات حقيقية محدثة تلقائياً لعدد الزوار والصفحات والأجهزة (توقيت الجزائر).'
                : 'Suivi en temps réel des visites, visiteurs uniques et pages consultées.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{isAr ? 'تحديث الأرقام' : 'Actualiser'}</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-bold text-red-700 hover:bg-red-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{isAr ? 'تصفير العداد' : 'Réinitialiser'}</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5 rounded-xl border border-red-300 bg-red-50 px-2.5 py-1.5">
              <span className="text-xs font-bold text-red-800">
                {isAr ? 'تأكيد التصفير؟' : 'Confirmer ?'}
              </span>
              <button
                type="button"
                disabled={resetting}
                onClick={handleConfirmReset}
                className="rounded-lg bg-red-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-red-700"
              >
                {isAr ? 'نعم' : 'Oui'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100"
              >
                {isAr ? 'إلغاء' : 'Non'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">
              {isAr ? 'متصلون الآن (آخر 5 د)' : 'En ligne (5 min)'}
            </span>
            <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500 ring-4 ring-emerald-100" />
          </div>
          <p className="mt-2 font-mono-nums text-3xl font-extrabold text-slate-950">
            {data.liveVisitorsNow}
          </p>
          <p className="mt-1 text-xs font-medium text-emerald-700">
            {isAr ? 'زوار يتصفحون الموقع حالياً' : 'Visiteurs actifs maintenant'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">
              {isAr ? 'زيارات اليوم' : 'Visites aujourd’hui'}
            </span>
            <Activity className="h-4 w-4 text-red-600" />
          </div>
          <p className="mt-2 font-mono-nums text-3xl font-extrabold text-slate-950">
            {data.todayViews}
          </p>
          <p className="mt-1 text-xs font-medium text-slate-600">
            {isAr
              ? `منهم ${data.todayUnique} زائر فريد اليوم`
              : `${data.todayUnique} visiteurs uniques`}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">
              {isAr ? 'آخر 7 أيام' : '7 derniers jours'}
            </span>
            <TrendingUp className="h-4 w-4 text-slate-700" />
          </div>
          <p className="mt-2 font-mono-nums text-3xl font-extrabold text-slate-950">
            {data.last7DaysViews}
          </p>
          <p className="mt-1 text-xs font-medium text-slate-600">
            {isAr
              ? `${data.last7DaysUnique} زائر فريد (${growthPct >= 0 ? '+' : ''}${growthPct}%)`
              : `${data.last7DaysUnique} uniques (${growthPct >= 0 ? '+' : ''}${growthPct}%)`}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-950 p-5 text-white shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300">
              {isAr ? 'إجمالي الزيارات' : 'Total cumulé'}
            </span>
            <Users className="h-4 w-4 text-red-500" />
          </div>
          <p className="mt-2 font-mono-nums text-3xl font-extrabold text-white">
            {data.totalViews}
          </p>
          <p className="mt-1 text-xs font-medium text-slate-300">
            {isAr
              ? `إجمالي الزوار الفريدين: ${data.totalUnique}`
              : `${data.totalUnique} visiteurs uniques au total`}
          </p>
        </div>
      </div>

      {/* Main Chart Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-display text-base font-extrabold text-slate-950 sm:text-lg">
              {range === 'hourly'
                ? isAr
                  ? 'توزيع الزيارات حسب ساعات اليوم'
                  : 'Trafic horaire du jour'
                : isAr
                  ? 'منحنى الزوار والزيارات اليومية'
                  : 'Courbe des visites quotidiennes'}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-red-600" />
                {isAr ? 'تصفح الصفحات (Visits)' : 'Pages vues'}
              </span>
              {range !== 'hourly' && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-slate-900" />
                  {isAr ? 'زوار فريدون (Unique)' : 'Visiteurs uniques'}
                </span>
              )}
            </div>
          </div>

          <div className="inline-flex w-fit flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
            {(
              [
                { key: '7d', label: isAr ? '7 أيام' : '7 j' },
                { key: '14d', label: isAr ? '14 يوماً' : '14 j' },
                { key: '30d', label: isAr ? '30 يوماً' : '30 j' },
                { key: 'hourly', label: isAr ? 'ساعات اليوم' : 'Aujourd’hui (24h)' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => {
                  setRange(opt.key);
                  setHoveredIdx(null);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  range === opt.key
                    ? 'bg-slate-950 text-white'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Active Tooltip / Readout Bar */}
        <div className="mt-3 flex min-h-8 items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2 text-xs">
          {activePoint ? (
            <div className="flex flex-wrap items-center gap-4 font-bold text-slate-900">
              <span dir="ltr" className="font-mono-nums text-slate-600">
                {activePoint.fullLabel}
              </span>
              <span className="text-red-600">
                {isAr
                  ? `الزيارات: ${activePoint.views}`
                  : `Pages vues : ${activePoint.views}`}
              </span>
              {range !== 'hourly' && (
                <span className="text-slate-950">
                  {isAr
                    ? `زوار فريدون: ${activePoint.unique}`
                    : `Visiteurs uniques : ${activePoint.unique}`}
                </span>
              )}
            </div>
          ) : (
            <span className="text-slate-500">
              {isAr
                ? 'مرّر المؤشر أو اضغط على أي عمود في المخطط لعرض التفاصيل الدقيقة.'
                : 'Survolez ou touchez une barre pour afficher les chiffres exacts.'}
            </span>
          )}
        </div>

        {/* Responsive SVG Chart */}
        <div className="mt-3 w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="h-64 min-w-[560px] w-full select-none"
            role="img"
            aria-label={isAr ? 'مخطط زوار الموقع' : 'Graphique des visiteurs'}
          >
            <defs>
              <linearGradient id="wailTrafficGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#DC2626" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#DC2626" stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {/* Horizontal Grid Lines + Y Labels */}
            {yTicks.map((tickVal, idx) => {
              const yPos = padT + plotH - (tickVal / maxVal) * plotH;
              return (
                <g key={idx}>
                  <line
                    x1={padL}
                    x2={svgW - padR}
                    y1={yPos}
                    y2={yPos}
                    stroke="#E2E8F0"
                    strokeDasharray={idx === 0 ? undefined : '4 4'}
                    strokeWidth="1"
                  />
                  <text
                    x={padL - 8}
                    y={yPos + 4}
                    textAnchor="end"
                    className="fill-slate-400 text-[10px] font-semibold"
                  >
                    {tickVal}
                  </text>
                </g>
              );
            })}

            {/* Area fill under trend curve */}
            {areaPath && <path d={areaPath} fill="url(#wailTrafficGrad)" />}

            {/* Bars */}
            {chartItems.map((item, idx) => {
              const cx = padL + idx * stepW + stepW / 2;
              const viewsH = (item.views / maxVal) * plotH;
              const uniqH = (item.unique / maxVal) * plotH;
              const isHovered = hoveredIdx === idx;
              const showXLabel =
                chartItems.length <= 14 ||
                idx % (chartItems.length >= 24 ? 3 : 2) === 0 ||
                idx === chartItems.length - 1;

              return (
                <g
                  key={item.fullLabel}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  onClick={() => setHoveredIdx(idx)}
                  className="cursor-pointer"
                >
                  {/* Hover column highlight */}
                  <rect
                    x={padL + idx * stepW}
                    y={padT}
                    width={stepW}
                    height={plotH}
                    fill={isHovered ? '#F1F5F9' : 'transparent'}
                    rx="4"
                  />

                  {/* Views bar */}
                  <rect
                    x={range === 'hourly' ? cx - barW / 2 : cx - barW * 0.72}
                    y={padT + plotH - viewsH}
                    width={range === 'hourly' ? barW : barW * 0.68}
                    height={Math.max(2, viewsH)}
                    rx="3"
                    fill={isHovered ? '#B91C1C' : '#DC2626'}
                    opacity={item.views === 0 ? 0.2 : 0.9}
                  />

                  {/* Unique visitors bar */}
                  {range !== 'hourly' && (
                    <rect
                      x={cx + barW * 0.08}
                      y={padT + plotH - uniqH}
                      width={barW * 0.64}
                      height={Math.max(2, uniqH)}
                      rx="3"
                      fill="#0F172A"
                      opacity={item.unique === 0 ? 0.15 : 0.9}
                    />
                  )}

                  {/* X Axis label */}
                  {showXLabel && (
                    <text
                      x={cx}
                      y={svgH - 10}
                      textAnchor="middle"
                      className="fill-slate-500 text-[10px] font-semibold"
                    >
                      {item.label}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Smooth Trend Polyline & Dots */}
            {chartItems.length > 1 && (
              <polyline
                fill="none"
                stroke="#DC2626"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={pointsLine}
                className="pointer-events-none"
              />
            )}
            {chartItems.map((item, idx) => {
              const cx = padL + idx * stepW + stepW / 2;
              const cy = padT + plotH - (item.views / maxVal) * plotH;
              const isHovered = hoveredIdx === idx;
              return (
                <circle
                  key={`dot-${item.fullLabel}`}
                  cx={cx}
                  cy={cy}
                  r={isHovered ? 4.5 : 2.5}
                  fill="#FFFFFF"
                  stroke="#DC2626"
                  strokeWidth="2"
                  className="pointer-events-none"
                />
              );
            })}
          </svg>
        </div>
      </div>

      {/* Breakdown Grid: Pages, Languages, Devices */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Top Pages */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="font-display text-sm font-extrabold text-slate-950">
            {isAr ? 'الصفحات الأكثر زيارة' : 'Pages les plus visitées'}
          </h3>
          <div className="mt-4 space-y-3">
            {data.pageBreakdown.map((entry) => {
              const pct = Math.round((entry.views / totalPageViewsSum) * 100);
              return (
                <div key={entry.page}>
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-700">
                      {pageLabels[entry.page] || entry.page}
                    </span>
                    <span className="font-mono-nums text-slate-950">
                      {entry.views} ({pct}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-red-600 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Visitor Languages */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-red-600" />
            <h3 className="font-display text-sm font-extrabold text-slate-950">
              {isAr ? 'لغات تصفح الزوار' : 'Langues des visiteurs'}
            </h3>
          </div>
          <div className="mt-4 space-y-3">
            {(
              [
                { key: 'ar', label: isAr ? 'العربية (AR)' : 'Arabe (AR)', color: 'bg-emerald-600' },
                { key: 'fr', label: isAr ? 'الفرنسية (FR)' : 'Français (FR)', color: 'bg-slate-900' },
                { key: 'en', label: isAr ? 'الإنجليزية (EN)' : 'Anglais (EN)', color: 'bg-red-600' },
              ] as const
            ).map((item) => {
              const count = data.langBreakdown[item.key] || 0;
              const pct = Math.round((count / totalLangSum) * 100);
              return (
                <div key={item.key}>
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-700">{item.label}</span>
                    <span className="font-mono-nums text-slate-950">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${item.color} transition-all`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Devices */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="font-display text-sm font-extrabold text-slate-950">
            {isAr ? 'الأجهزة المستخدمة' : 'Appareils utilisés'}
          </h3>
          <div className="mt-4 space-y-3">
            {(
              [
                {
                  key: 'mobile',
                  icon: Smartphone,
                  label: isAr ? 'هاتف محمول (Mobile)' : 'Mobile',
                  color: 'bg-red-600',
                },
                {
                  key: 'desktop',
                  icon: Monitor,
                  label: isAr ? 'حاسوب (Desktop)' : 'Ordinateur',
                  color: 'bg-slate-900',
                },
                {
                  key: 'tablet',
                  icon: Tablet,
                  label: isAr ? 'جهاز لوحي (Tablet)' : 'Tablette',
                  color: 'bg-amber-600',
                },
              ] as const
            ).map((dev) => {
              const Icon = dev.icon;
              const count = data.deviceBreakdown[dev.key] || 0;
              const pct = Math.round((count / totalDeviceSum) * 100);
              return (
                <div key={dev.key}>
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="inline-flex items-center gap-1.5 text-slate-700">
                      <Icon className="h-3.5 w-3.5 text-slate-500" />
                      <span>{dev.label}</span>
                    </span>
                    <span className="font-mono-nums text-slate-950">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${dev.color} transition-all`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

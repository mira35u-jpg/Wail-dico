import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Facebook,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  Truck,
} from 'lucide-react';
import { useState } from 'react';
import { useSiteData } from '../context/SiteDataContext';
import { getLocationLabel } from '../data/portfolioData';
import { type Language, UI_COPY } from '../i18n/translations';
import { PAGE_HASHES, type PageId } from '../navigation';
import { TikTokIcon } from './TikTokIcon';
import { WorkshopMap } from './WorkshopMap';

interface ContactPageProps {
  onNavigate: (page: PageId) => void;
  lang: Language;
}

export function ContactPage({ onNavigate, lang }: ContactPageProps) {
  const { contact, buildWhatsappUrl } = useSiteData();
  const [copiedKey, setCopiedKey] = useState<'wa' | 'tel' | null>(null);
  const t = UI_COPY[lang].contact;
  const isRtl = lang === 'ar';

  const handleCopy = async (text: string, key: 'wa' | 'tel') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Clipboard fallback ignored safely
    }
  };

  return (
    <section className="bg-[#070709] py-16 text-[#F5F3EE] sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-bold tracking-wider text-amber-400 uppercase">
            {t.kicker}
          </p>
          <h1
            className="font-editorial mx-auto mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-white sm:text-5xl"
            style={{ textWrap: 'balance' }}
          >
            {t.title}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-zinc-400">
            {t.subtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <a
              href={buildWhatsappUrl(lang)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-lg bg-red-600 px-6 py-3 text-base font-bold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-red-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
            >
              <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{t.waBtn}</span>
            </a>

            <a
              href={contact.phoneHref}
              className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-lg border border-white/15 bg-[#121218] px-6 py-3 text-base font-bold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-amber-400/50 hover:bg-[#191922] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
            >
              <Phone className="h-5 w-5 shrink-0 text-amber-400" aria-hidden="true" />
              <span>{t.callBtn}</span>
            </a>

            <a
              href={contact.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-lg border border-blue-500/40 bg-blue-600/20 px-6 py-3 text-base font-bold text-blue-200 whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-blue-600/35"
            >
              <Facebook className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{t.fbBtn}</span>
            </a>

            <a
              href={contact.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-lg border border-pink-500/40 bg-pink-600/20 px-6 py-3 text-base font-bold text-pink-200 whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-pink-600/35"
            >
              <Instagram className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{t.igBtn}</span>
            </a>

            <a
              href={contact.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-lg border border-white/15 bg-white/5 px-6 py-3 text-base font-bold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-white/10"
            >
              <TikTokIcon className="h-5 w-5 shrink-0" />
              <span>{t.tiktokBtn}</span>
            </a>
          </div>
        </div>

        {/* Direct Channels Grid */}
        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#101015] px-5 py-4">
            <div>
              <p className="text-xs font-medium text-zinc-400">{t.waLabel}</p>
              <p
                dir="ltr"
                className="mt-1 font-mono-nums text-base font-bold text-white sm:text-lg"
              >
                {contact.whatsappDisplay}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(contact.whatsappDisplay, 'wa')}
              aria-label={t.copyBtn}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 text-xs font-semibold text-zinc-200 transition-colors hover:bg-white/10"
            >
              {copiedKey === 'wa' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span>{t.copiedBtn}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>{t.copyBtn}</span>
                </>
              )}
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#101015] px-5 py-4">
            <div>
              <p className="text-xs font-medium text-zinc-400">{t.telLabel}</p>
              <p
                dir="ltr"
                className="mt-1 font-mono-nums text-base font-bold text-white sm:text-lg"
              >
                {contact.phoneDisplay}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(contact.phoneDisplay, 'tel')}
              aria-label={t.copyBtn}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 text-xs font-semibold text-zinc-200 transition-colors hover:bg-white/10"
            >
              {copiedKey === 'tel' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span>{t.copiedBtn}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>{t.copyBtn}</span>
                </>
              )}
            </button>
          </div>

          <a
            href={contact.facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#101015] px-5 py-4 transition-colors hover:border-blue-400/50"
          >
            <div className="flex items-center gap-3">
              <Facebook
                className="h-5 w-5 shrink-0 text-blue-400"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-medium text-zinc-400">
                  {t.fbLabel}
                </p>
                <p className="mt-1 text-base font-bold text-white">
                  {contact.brandName}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-400 whitespace-nowrap shrink-0">
              <span>{t.fbAction}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </a>

          <a
            href={contact.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#101015] px-5 py-4 transition-colors hover:border-pink-400/50"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Instagram
                className="h-5 w-5 shrink-0 text-pink-400"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-xs font-medium text-zinc-400">
                  {t.igLabel}
                </p>
                <p
                  dir="ltr"
                  className="mt-1 truncate text-sm font-bold text-white"
                >
                  {contact.instagramHandle}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-pink-400 whitespace-nowrap shrink-0">
              <span>{t.igAction}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </a>

          <a
            href={contact.tiktokUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#101015] px-5 py-4 transition-colors hover:border-white/30"
          >
            <div className="flex items-center gap-3 min-w-0">
              <TikTokIcon className="h-5 w-5 shrink-0 text-white" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-zinc-400">
                  {t.tiktokLabel}
                </p>
                <p
                  dir="ltr"
                  className="mt-1 truncate text-sm font-bold text-white"
                >
                  {contact.tiktokHandle}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-zinc-200 whitespace-nowrap shrink-0">
              <span>{t.tiktokAction}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </a>

          <a
            href={contact.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#101015] px-5 py-4 transition-colors hover:border-amber-400/50"
          >
            <div className="flex items-center gap-3 min-w-0">
              <MapPin className="h-5 w-5 shrink-0 text-amber-400" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-zinc-400">{t.locLabel}</p>
                <p className="mt-1 truncate text-base font-bold text-white">
                  {getLocationLabel(lang)}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-400 whitespace-nowrap shrink-0">
              <span>{t.mapAction}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </a>
        </div>

        {/* Interactive Google Map */}
        <div className="mt-8">
          <WorkshopMap lang={lang} />
        </div>

        {/* Service Details */}
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-[#101015] p-6">
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-amber-400" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-white">
                {t.hoursTitle}
              </h2>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400">
              {t.hoursBody}
            </p>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#101015] p-6">
            <div>
              <div className="flex items-center gap-3">
                <Truck className="h-5 w-5 text-amber-400" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-white">
                  {t.builderTitle}
                </h2>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                {t.builderBody}
              </p>
            </div>

            <div className="mt-5">
              <a
                href={PAGE_HASHES.process}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('process');
                }}
                className="inline-flex items-center gap-2 text-sm font-bold text-amber-400 hover:text-amber-300"
              >
                <span>{t.builderLink}</span>
                {isRtl ? (
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                )}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

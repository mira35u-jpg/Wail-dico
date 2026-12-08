import {
  Facebook,
  Instagram,
  Lock,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { useState } from 'react';
import { useSiteData } from '../context/SiteDataContext';
import { type Language, UI_COPY } from '../i18n/translations';
import { PAGE_HASHES, type PageId } from '../navigation';
import { TikTokIcon } from './TikTokIcon';

interface ContactFooterProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  lang: Language;
}

export function ContactFooter({
  currentPage,
  onNavigate,
  lang,
}: ContactFooterProps) {
  const [logoError, setLogoError] = useState(false);
  const { contact, buildWhatsappUrl, trackWhatsappClick } = useSiteData();

  const navCopy = UI_COPY[lang].nav;
  const footerCopy = UI_COPY[lang].footer;

  const footerLinks: { page: PageId; label: string }[] = [
    { page: 'home', label: navCopy.home },
    { page: 'works', label: navCopy.works },
    { page: 'process', label: navCopy.process },
    { page: 'faq', label: navCopy.faq },
    { page: 'contact', label: navCopy.contact },
  ];

  const adminLabel = lang === 'ar' ? 'الإدارة' : lang === 'fr' ? 'Admin' : 'Admin';

  return (
    <footer className="border-t border-white/10 bg-[#070709] text-[#F5F3EE]">
      {currentPage !== 'contact' && currentPage !== 'admin' && (
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-xl border border-white/10 bg-[#101015] p-6 sm:p-8 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <h2 className="font-editorial text-2xl font-semibold text-white sm:text-3xl">
                {footerCopy.ctaTitle}
              </h2>
              <p className="mt-2 text-sm text-zinc-400 sm:text-base">
                {footerCopy.ctaBody}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={buildWhatsappUrl(lang)}
                onClick={trackWhatsappClick}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-bold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-red-500"
              >
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{footerCopy.waDirect}</span>
              </a>
              <a
                href={contact.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-blue-500/40 bg-blue-600/20 px-4 py-2.5 text-sm font-bold text-blue-200 whitespace-nowrap shrink-0 transition-colors hover:bg-blue-600/35"
              >
                <Facebook className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{footerCopy.fbDirect}</span>
              </a>
              <a
                href={contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-pink-500/40 bg-pink-600/20 px-4 py-2.5 text-sm font-bold text-pink-200 whitespace-nowrap shrink-0 transition-colors hover:bg-pink-600/35"
              >
                <Instagram className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{footerCopy.igDirect}</span>
              </a>
              <a
                href={contact.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-bold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-white/10"
              >
                <TikTokIcon className="h-4 w-4 shrink-0" />
                <span>{footerCopy.tiktokDirect}</span>
              </a>
              <a
                href={contact.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-amber-400/30 bg-amber-500/10 px-4 py-2.5 text-sm font-bold text-amber-300 whitespace-nowrap shrink-0 transition-colors hover:bg-amber-500/20"
              >
                <MapPin className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                <span>{footerCopy.mapDirect}</span>
              </a>
              <a
                href={contact.phoneHref}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-bold text-zinc-100 whitespace-nowrap shrink-0 transition-colors hover:bg-white/10"
              >
                <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span dir="ltr" className="font-mono-nums">
                  {contact.phoneDisplay}
                </span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Quiet Footer Bar */}
      <div className="border-t border-white/10 bg-[#050507]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 text-center sm:flex-row sm:px-6 sm:text-start lg:px-8">
          <div className="flex items-center gap-3">
            {!logoError && (
              <img
                src={contact.logoSrc}
                alt={contact.brandName}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="h-8 w-8 rounded border border-white/15 bg-black object-cover"
              />
            )}
            <p className="text-xs font-medium text-zinc-400 sm:text-sm">
              © {new Date().getFullYear()} {footerCopy.copyright}
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center justify-center gap-5 text-xs font-semibold text-zinc-400 sm:text-sm"
          >
            {footerLinks.map((link) => (
              <a
                key={link.page}
                href={PAGE_HASHES[link.page]}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(link.page);
                }}
                className={
                  currentPage === link.page
                    ? 'text-amber-400'
                    : 'transition-colors hover:text-white'
                }
              >
                {link.label}
              </a>
            ))}
            <a
              href={contact.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook WAIL DICO"
              className="inline-flex items-center gap-1.5 text-blue-400 transition-colors hover:text-blue-300"
            >
              <Facebook className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{footerCopy.fbDirect}</span>
            </a>
            <a
              href={contact.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram WAIL DICO"
              className="inline-flex items-center gap-1.5 text-pink-400 transition-colors hover:text-pink-300"
            >
              <Instagram className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{footerCopy.igDirect}</span>
            </a>
            <a
              href={contact.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok WAIL DICO"
              className="inline-flex items-center gap-1.5 text-zinc-200 transition-colors hover:text-amber-400"
            >
              <TikTokIcon className="h-4 w-4 shrink-0" />
              <span>{footerCopy.tiktokDirect}</span>
            </a>
            <a
              href={contact.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Google Maps WAIL DICO"
              className="inline-flex items-center gap-1.5 text-amber-400 transition-colors hover:text-amber-300"
            >
              <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{footerCopy.mapDirect}</span>
            </a>
            <a
              href={PAGE_HASHES.admin}
              aria-label={adminLabel}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('admin');
              }}
              className={`inline-flex items-center gap-1.5 transition-colors ${
                currentPage === 'admin'
                  ? 'text-amber-400'
                  : 'text-zinc-500 hover:text-zinc-200'
              }`}
            >
              <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{adminLabel}</span>
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}

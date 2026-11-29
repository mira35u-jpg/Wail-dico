import { useCallback, useEffect, useRef, useState } from 'react';
import { AdminPage } from './components/AdminPage';
import { BenefitsBento } from './components/BenefitsBento';
import { ContactFooter } from './components/ContactFooter';
import { ContactPage } from './components/ContactPage';
import { FaqAccordion } from './components/FaqAccordion';
import { HeroSection } from './components/HeroSection';
import { HomeFeaturedWorks } from './components/HomeFeaturedWorks';
import { HomePagesDirectory } from './components/HomePagesDirectory';
import { Navbar } from './components/Navbar';
import { PortfolioSection } from './components/PortfolioSection';
import { ProcessAndConfigurator } from './components/ProcessAndConfigurator';
import { Testimonials } from './components/Testimonials';
import { SiteDataProvider } from './context/SiteDataContext';
import { type Language, PAGE_TITLES } from './i18n/translations';
import { PAGE_HASHES, type PageId, parsePageFromHash } from './navigation';

const STORAGE_LANG_KEY = 'wail_dico_lang';
const STORAGE_VID_KEY = 'wail_dico_vid';

function getOrCreateVisitorId(): string {
  if (typeof window === 'undefined') return '';
  try {
    const existing = window.localStorage.getItem(STORAGE_VID_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
      return existing;
    }
    const generated =
      typeof window.crypto?.randomUUID === 'function'
        ? window.crypto.randomUUID()
        : `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(STORAGE_VID_KEY, generated);
    return generated;
  } catch {
    return '';
  }
}

function getInitialLanguage(): Language {
  if (typeof window === 'undefined') return 'fr';
  const saved = window.localStorage.getItem(STORAGE_LANG_KEY);
  if (saved === 'fr' || saved === 'ar' || saved === 'en') {
    return saved;
  }
  return 'fr';
}

function getInitialPage(): PageId {
  if (typeof window === 'undefined') return 'home';
  if (parsePageFromHash(window.location.hash) === 'admin') {
    return 'admin';
  }
  return 'home';
}

export default function App() {
  const [lang, setLang] = useState<Language>(getInitialLanguage);
  const [currentPage, setCurrentPage] = useState<PageId>(getInitialPage);
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const lastTrackedRef = useRef<{ page: string; ts: number }>({ page: '', ts: 0 });

  const handleLanguageChange = useCallback((nextLang: Language) => {
    setLang(nextLang);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_LANG_KEY, nextLang);
    }
  }, []);

  const navigate = useCallback((page: PageId) => {
    setCurrentPage(page);
    const targetHash = PAGE_HASHES[page];
    if (typeof window !== 'undefined') {
      if (window.location.hash !== targetHash) {
        window.history.pushState(null, '', targetHash);
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.location.hash &&
      window.location.hash !== PAGE_HASHES.home &&
      parsePageFromHash(window.location.hash) !== 'admin'
    ) {
      window.history.replaceState(null, '', PAGE_HASHES.home);
    }
  }, []);

  useEffect(() => {
    const handleQuotaExceeded = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = PAGE_TITLES[lang][currentPage];
  }, [lang, currentPage]);

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentPage(parsePageFromHash(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    if (currentPage === 'admin') return;
    const now = Date.now();
    if (
      lastTrackedRef.current.page === currentPage &&
      now - lastTrackedRef.current.ts < 2000
    ) {
      return;
    }
    lastTrackedRef.current = { page: currentPage, ts: now };

    const visitorId = getOrCreateVisitorId();
    fetch('/api/analytics/visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: JSON.stringify({
        page: currentPage,
        lang,
        visitorId,
      }),
    }).catch(() => {
      // Analytics errors never disrupt user browsing
    });
  }, [currentPage, lang]);

  return (
    <SiteDataProvider>
      <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
        {quotaExceeded && (
          <div
            dir="ltr"
            className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm"
          >
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}

        <Navbar
          currentPage={currentPage}
          onNavigate={navigate}
          lang={lang}
          onLanguageChange={handleLanguageChange}
        />

        <main className="flex-1">
          {currentPage === 'home' && (
            <>
              <HeroSection onNavigate={navigate} lang={lang} />
              <BenefitsBento onNavigate={navigate} lang={lang} />
              <HomeFeaturedWorks onNavigate={navigate} lang={lang} />
              <Testimonials onNavigate={navigate} lang={lang} />
              <HomePagesDirectory onNavigate={navigate} lang={lang} />
            </>
          )}

          {currentPage === 'works' && <PortfolioSection lang={lang} />}

          {currentPage === 'process' && <ProcessAndConfigurator lang={lang} />}

          {currentPage === 'faq' && <FaqAccordion lang={lang} />}

          {currentPage === 'contact' && (
            <ContactPage onNavigate={navigate} lang={lang} />
          )}

          {currentPage === 'admin' && (
            <AdminPage onNavigate={navigate} lang={lang} />
          )}
        </main>

        <ContactFooter
          currentPage={currentPage}
          onNavigate={navigate}
          lang={lang}
        />
      </div>
    </SiteDataProvider>
  );
}

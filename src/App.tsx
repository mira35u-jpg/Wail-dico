import {
  Component,
  lazy,
  type ReactNode,
  Suspense,
  useCallback,
  useEffect,
  useState,
} from 'react';
import { BenefitsBento } from './components/BenefitsBento';
import { ContactFooter } from './components/ContactFooter';
import { ExpressiveScrollShowcase } from './components/ExpressiveScrollShowcase';
import { HomeCollectionIndex } from './components/HomeCollectionIndex';
import { HomePagesDirectory } from './components/HomePagesDirectory';
import { Navbar } from './components/Navbar';
import { Testimonials } from './components/Testimonials';
import { SiteDataProvider } from './context/SiteDataContext';
import type { PortfolioCategory } from './data/portfolioData';
import { type Language, PAGE_TITLES } from './i18n/translations';
import { PAGE_HASHES, type PageId, parsePageFromHash } from './navigation';

const PortfolioSection = lazy(() =>
  import('./components/PortfolioSection').then((m) => ({
    default: m.PortfolioSection,
  })),
);
const ProcessAndConfigurator = lazy(() =>
  import('./components/ProcessAndConfigurator').then((m) => ({
    default: m.ProcessAndConfigurator,
  })),
);
const FaqAccordion = lazy(() =>
  import('./components/FaqAccordion').then((m) => ({
    default: m.FaqAccordion,
  })),
);
const ContactPage = lazy(() =>
  import('./components/ContactPage').then((m) => ({
    default: m.ContactPage,
  })),
);
const AdminPage = lazy(() =>
  import('./components/AdminPage').then((m) => ({
    default: m.AdminPage,
  })),
);

const STORAGE_LANG_KEY = 'wail_dico_lang';
const STORAGE_VISITOR_KEY = 'wail_dico_vid';

function getOrCreateVisitorId(): string {
  if (typeof window === 'undefined') return 'ssr';
  let vid = window.localStorage.getItem(STORAGE_VISITOR_KEY);
  if (!vid) {
    vid = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    window.localStorage.setItem(STORAGE_VISITOR_KEY, vid);
  }
  return vid;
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
  return parsePageFromHash(window.location.hash);
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class AppErrorBoundary extends Component<
  { children: ReactNode; lang: Language },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const labels: Record<Language, { title: string; btn: string }> = {
      ar: {
        title: 'حدث خلل مؤقت أثناء تحميل الصفحة.',
        btn: 'إعادة تحميل الصفحة',
      },
      fr: {
        title: 'Une erreur temporaire s’est produite lors du chargement.',
        btn: 'Recharger la page',
      },
      en: {
        title: 'A temporary error occurred while loading this page.',
        btn: 'Reload page',
      },
    };
    const copy = labels[this.props.lang];

    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 py-16 text-center">
        <p className="font-editorial text-xl font-semibold text-white">
          {copy.title}
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-5 min-h-11 rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-bold text-black transition-colors hover:bg-amber-300"
        >
          {copy.btn}
        </button>
      </div>
    );
  }
}

function PageLoadingFallback({ lang }: { lang: Language }) {
  const labels: Record<Language, string> = {
    ar: 'جاري تحميل المحتوى...',
    fr: 'Chargement...',
    en: 'Loading...',
  };
  return (
    <div className="flex min-h-[55vh] items-center justify-center bg-[#070709] px-6 py-16 text-sm font-medium text-zinc-400">
      <span>{labels[lang]}</span>
    </div>
  );
}

function AppShell() {
  const [lang, setLang] = useState<Language>(getInitialLanguage);
  const [currentPage, setCurrentPage] = useState<PageId>(getInitialPage);
  const [workCategory, setWorkCategory] = useState<'all' | PortfolioCategory>('all');
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  const handleLanguageChange = useCallback((nextLang: Language) => {
    setLang(nextLang);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_LANG_KEY, nextLang);
    }
  }, []);

  const navigate = useCallback((page: PageId, category?: PortfolioCategory) => {
    if (page === 'works') {
      setWorkCategory(category ?? 'all');
    }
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
    if (typeof window !== 'undefined' && !window.location.hash) {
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
    try {
      const device =
        typeof window !== 'undefined' && window.innerWidth >= 1024
          ? 'desktop'
          : 'mobile';
      void fetch('/api/analytics/visit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          page: currentPage,
          lang,
          device,
          visitorId: getOrCreateVisitorId(),
        }),
        keepalive: true,
      });
    } catch {
      // Ignore network/analytics failures
    }
  }, [currentPage, lang]);

  return (
    <div className="flex min-h-screen flex-col bg-[#070709] text-[#F5F3EE]">
      {quotaExceeded && (
        <div
          dir="ltr"
          className="sticky top-0 z-50 border-b border-amber-500/30 bg-amber-950/90 px-4 py-2.5 text-center text-xs text-amber-100 shadow-sm md:text-sm"
        >
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-amber-300 underline hover:text-amber-200"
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
        <AppErrorBoundary lang={lang}>
          <Suspense fallback={<PageLoadingFallback lang={lang} />}>
            {currentPage === 'home' && (
              <>
                <ExpressiveScrollShowcase onNavigate={navigate} lang={lang} />
                <HomeCollectionIndex onNavigate={navigate} lang={lang} />
                <BenefitsBento onNavigate={navigate} lang={lang} />
                <Testimonials onNavigate={navigate} lang={lang} />
                <HomePagesDirectory onNavigate={navigate} lang={lang} />
              </>
            )}

            {currentPage === 'works' && (
              <PortfolioSection
                lang={lang}
                initialCategory={workCategory}
                onCategoryChange={setWorkCategory}
              />
            )}

            {currentPage === 'process' && <ProcessAndConfigurator lang={lang} />}

            {currentPage === 'faq' && <FaqAccordion lang={lang} />}

            {currentPage === 'contact' && (
              <ContactPage onNavigate={navigate} lang={lang} />
            )}

            {currentPage === 'admin' && (
              <AdminPage lang={lang} onBackHome={() => navigate('home')} />
            )}
          </Suspense>
        </AppErrorBoundary>
      </main>

      <ContactFooter
        currentPage={currentPage}
        onNavigate={navigate}
        lang={lang}
      />
    </div>
  );
}

export default function App() {
  return (
    <SiteDataProvider>
      <AppShell />
    </SiteDataProvider>
  );
}

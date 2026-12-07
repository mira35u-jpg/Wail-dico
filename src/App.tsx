import { useCallback, useEffect, useState } from 'react';
import { BenefitsBento } from './components/BenefitsBento';
import { ContactFooter } from './components/ContactFooter';
import { ContactPage } from './components/ContactPage';
import { ExpressiveScrollShowcase } from './components/ExpressiveScrollShowcase';
import { FaqAccordion } from './components/FaqAccordion';
import { HomeCollectionIndex } from './components/HomeCollectionIndex';
import { HomePagesDirectory } from './components/HomePagesDirectory';
import { Navbar } from './components/Navbar';
import { PortfolioSection } from './components/PortfolioSection';
import { ProcessAndConfigurator } from './components/ProcessAndConfigurator';
import { Testimonials } from './components/Testimonials';
import { SiteDataProvider } from './context/SiteDataContext';
import type { PortfolioCategory } from './data/portfolioData';
import { type Language, PAGE_TITLES } from './i18n/translations';
import { PAGE_HASHES, type PageId, parsePageFromHash } from './navigation';

const STORAGE_LANG_KEY = 'wail_dico_lang';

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

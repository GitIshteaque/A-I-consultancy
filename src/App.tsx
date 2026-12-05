/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Navbar } from './components/Navbar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { Footer } from './components/Footer';
import { PopupHub, type PopupState } from './components/modals/PopupHub';
import { ProjectLiveDemoModal } from './components/projects/ProjectLiveDemoModal';
import { HomePage } from './pages/HomePage';
import { ServicesPage } from './pages/ServicesPage';
import { WorkLabPage } from './pages/WorkLabPage';
import { AboutPage } from './pages/AboutPage';
import { JobsPage } from './pages/JobsPage';
import { ContactPage } from './pages/ContactPage';
import {
  COMPANY_SERVICES,
  type CompanyProject,
  type CurrencyCode,
  type PageId,
} from './data/consultancyData';

const VALID_PAGES: PageId[] = ['home', 'services', 'work', 'about', 'jobs', 'contact'];

function getInitialPage(): PageId {
  if (typeof window === 'undefined') return 'home';
  const hash = window.location.hash.replace('#', '').toLowerCase() as PageId;
  return VALID_PAGES.includes(hash) ? hash : 'home';
}

function getInitialTheme(): boolean {
  if (typeof window === 'undefined') return false;
  return document.documentElement.classList.contains('dark');
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageId>(getInitialPage);
  const [isDark, setIsDark] = useState<boolean>(getInitialTheme);
  // USD default with instant INR currency converter
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  // FIRST100 (60% OFF launch offer) active by default; users can toggle/change anytime
  const [activeCoupon, setActiveCoupon] = useState<string | null>('FIRST100');
  const [popup, setPopup] = useState<PopupState>(null);
  const [demoProject, setDemoProject] = useState<CompanyProject | null>(null);
  const [preselectedService, setPreselectedService] = useState<string>(
    COMPANY_SERVICES[0].title,
  );
  const [preselectedBudget, setPreselectedBudget] = useState<string>('');

  // Sync theme to <html>, localStorage, and Android Chrome theme-color meta tag
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', isDark);
    try {
      localStorage.setItem('ai-consultancy-theme', isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors in restricted frames
    }
    const themeMeta = document.getElementById('theme-color-meta');
    if (themeMeta) {
      themeMeta.setAttribute('content', isDark ? '#070C16' : '#F6F7F9');
    }
  }, [isDark]);

  // Listen to browser / Android hardware Back & Forward hash navigation
  useEffect(() => {
    const onHashChange = () => {
      const next = getInitialPage();
      setCurrentPage(next);
      setPopup(null);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = useCallback((page: PageId) => {
    setPopup(null);
    setCurrentPage(page);
    if (typeof window !== 'undefined') {
      const targetHash = `#${page}`;
      if (window.location.hash !== targetHash) {
        window.history.pushState(null, '', targetHash);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleRequestQuote = useCallback(
    (serviceTitle: string, budgetHint?: string) => {
      setPreselectedService(serviceTitle);
      setPreselectedBudget(budgetHint ?? '');
      navigateTo('contact');
    },
    [navigateTo],
  );

  const handleUnlockCoupon = useCallback(
    (code: string) => {
      setActiveCoupon(code);
      navigateTo('services');
    },
    [navigateTo],
  );

  const toggleTheme = useCallback(() => {
    setIsDark((prev) => !prev);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#F6F7F9] dark:bg-[#070C16] text-[#0B1220] dark:text-slate-100 transition-colors duration-200">
        <Navbar
          currentPage={currentPage}
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onNavigate={navigateTo}
        />

        <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              {currentPage === 'home' && (
                <HomePage
                  isDark={isDark}
                  currency={currency}
                  activeCoupon={activeCoupon}
                  onNavigate={navigateTo}
                  onSelectPillar3D={(item) => setPopup({ type: 'pillar3d', item })}
                  onOpenFinder={() => setPopup({ type: 'finder' })}
                  onUnlockCoupon={handleUnlockCoupon}
                />
              )}

              {currentPage === 'services' && (
                <ServicesPage
                  currency={currency}
                  activeCoupon={activeCoupon}
                  onChangeCurrency={setCurrency}
                  onApplyCoupon={setActiveCoupon}
                  onSelectService={(item) => setPopup({ type: 'service', item })}
                  onComparePricing={() => setPopup({ type: 'pricingCompare' })}
                  onRequestQuote={handleRequestQuote}
                />
              )}

              {currentPage === 'work' && (
                <WorkLabPage
                  isDark={isDark}
                  currency={currency}
                  onNavigate={navigateTo}
                  onSelectPillar3D={(item) => setPopup({ type: 'pillar3d', item })}
                  onSelectProject={(item) => setPopup({ type: 'project', item })}
                  onLaunchDemo={(item) => setDemoProject(item)}
                  onSelectTestimonial={(item) =>
                    setPopup({ type: 'testimonial', item })
                  }
                  onUnlockCoupon={handleUnlockCoupon}
                />
              )}

              {currentPage === 'about' && (
                <AboutPage
                  onNavigate={navigateTo}
                  onOpenFounderBio={() => setPopup({ type: 'founderBio' })}
                  onOpenCofounderBio={() => setPopup({ type: 'cofounderBio' })}
                  onOpenStudioGuide={() => setPopup({ type: 'studioGuide' })}
                />
              )}

              {currentPage === 'jobs' && (
                <JobsPage
                  onSelectJob={(item) => setPopup({ type: 'jobDetail', item })}
                />
              )}

              {currentPage === 'contact' && (
                <ContactPage
                  currency={currency}
                  activeCoupon={activeCoupon}
                  preselectedService={preselectedService}
                  preselectedBudget={preselectedBudget}
                  onOpenStudioGuide={() => setPopup({ type: 'studioGuide' })}
                  onOpenQuoteDispatch={(payload) =>
                    setPopup({ type: 'quoteDispatch', payload })
                  }
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        <Footer
          onNavigate={navigateTo}
          onRequestQuote={handleRequestQuote}
          onOpenStudioGuide={() => setPopup({ type: 'studioGuide' })}
        />

        <MobileBottomNav currentPage={currentPage} onNavigate={navigateTo} />

        <PopupHub
          popup={popup}
          currency={currency}
          activeCoupon={activeCoupon}
          onClose={() => setPopup(null)}
          onNavigate={navigateTo}
          onRequestQuote={handleRequestQuote}
          onLaunchDemo={(item) => {
            setPopup(null);
            setDemoProject(item);
          }}
        />

        <ProjectLiveDemoModal
          project={demoProject}
          currency={currency}
          onClose={() => setDemoProject(null)}
          onRequestQuote={handleRequestQuote}
        />
      </div>
    </MotionConfig>
  );
}

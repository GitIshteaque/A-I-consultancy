import { motion, useScroll, useSpring } from 'motion/react';
import { MessageCircle, Moon, Sun } from 'lucide-react';
import { COMPANY_INFO, buildWhatsAppUrl, type PageId } from '../data/consultancyData';

interface NavbarProps {
  currentPage: PageId;
  isDark: boolean;
  onToggleTheme: () => void;
  onNavigate: (page: PageId) => void;
}

const NAV_PAGES: { id: PageId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'services', label: 'Services' },
  { id: 'work', label: 'Projects' },
  { id: 'about', label: 'About Us' },
  { id: 'jobs', label: 'Jobs' },
  { id: 'contact', label: 'Contact' },
];

export function Navbar({
  currentPage,
  isDark,
  onToggleTheme,
  onNavigate,
}: NavbarProps) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <header className="relative md:sticky top-0 z-40 bg-[#F6F7F9]/94 dark:bg-[#070C16]/94 md:backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/90 transition-colors duration-200">
      {/* Scroll-linked reading progress hairline */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-[2px] bg-[#1D4ED8] dark:bg-[#60A5FA] origin-left z-50 pointer-events-none"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="font-display text-lg md:text-xl font-bold tracking-tight text-[#0B1220] dark:text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded"
        >
          {COMPANY_INFO.name}
        </button>

        {/* Zone 2: 5 concise single-line desktop page links */}
        <nav aria-label="Primary Page Navigation" className="hidden md:flex items-center gap-7">
          {NAV_PAGES.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-2 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded ${
                  isActive
                    ? 'text-[#0B1220] dark:text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-[#0B1220] dark:hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="desktopPageUnderline"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute left-0 right-0 -bottom-[1px] h-[2px] bg-[#1D4ED8] dark:bg-[#60A5FA]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Theme Toggler + Single Primary Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Light mode' : 'Dark mode'}
            className="min-h-[42px] min-w-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1526] text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-500 flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
          >
            {isDark ? (
              <Sun className="w-[18px] h-[18px]" aria-hidden="true" />
            ) : (
              <Moon className="w-[18px] h-[18px]" aria-hidden="true" />
            )}
          </button>

          <a
            href={buildWhatsAppUrl('Hi A&I Consultancy! I want to inquire about your services and the FIRST100 offer.')}
            target="_blank"
            rel="noopener noreferrer"
            className="md:hidden inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold active:scale-[0.97] transition-transform whitespace-nowrap shrink-0"
          >
            <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
            WhatsApp
          </a>

          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="hidden md:inline-flex items-center justify-center min-h-[42px] px-5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold cta-sheen transition-colors duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1D4ED8]"
          >
            Get Quote
          </button>
        </div>
      </div>
    </header>
  );
}

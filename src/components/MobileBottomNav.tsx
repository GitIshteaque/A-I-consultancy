import { motion } from 'motion/react';
import { Briefcase, Building2, Home, Layers, MessageSquare, UserPlus } from 'lucide-react';
import type { PageId } from '../data/consultancyData';

interface MobileBottomNavProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
}

const MOBILE_TABS: { id: PageId; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'services', label: 'Services', icon: Layers },
  { id: 'work', label: 'Work', icon: Briefcase },
  { id: 'about', label: 'About', icon: Building2 },
  { id: 'jobs', label: 'Jobs', icon: UserPlus },
  { id: 'contact', label: 'Quote', icon: MessageSquare },
];

export function MobileBottomNav({
  currentPage,
  onNavigate,
}: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Mobile Page Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#0B1220]/95 backdrop-blur-md border-t border-slate-200/90 dark:border-slate-800 pb-safe transition-colors duration-200"
    >
      <div className="grid grid-cols-6 h-[60px] max-w-lg mx-auto px-0.5">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentPage === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1D4ED8] ${
                isActive
                  ? 'text-[#1D4ED8] dark:text-[#60A5FA]'
                  : 'text-slate-500 dark:text-slate-400 hover:text-[#0B1220] dark:hover:text-white'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="mobileBottomPageIndicator"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2.5px] rounded-b-full bg-[#1D4ED8] dark:bg-[#60A5FA]"
                />
              )}
              <Icon
                className="w-[20px] h-[20px]"
                strokeWidth={isActive ? 2.25 : 1.85}
                aria-hidden="true"
              />
              <span className="text-[10px] font-semibold tracking-tight leading-none whitespace-nowrap">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

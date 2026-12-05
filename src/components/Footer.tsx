import { ArrowUp, ExternalLink, Globe, MapPin, MessageCircle } from 'lucide-react';
import {
  COFOUNDER_ABOUT,
  COMPANY_INFO,
  FOUNDER_ABOUT,
  buildWhatsAppUrl,
  type PageId,
} from '../data/consultancyData';

interface FooterProps {
  onNavigate: (page: PageId) => void;
  onRequestQuote: (serviceTitle: string, budgetHint?: string) => void;
  onOpenStudioGuide: () => void;
}

const FOOTER_PAGES: { id: PageId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'services', label: 'Services & Pricing' },
  { id: 'work', label: 'Projects & BI' },
  { id: 'about', label: 'About & Founders' },
  { id: 'jobs', label: 'Jobs & Internships' },
  { id: 'contact', label: 'Quote & Contact' },
];

export function Footer({
  onNavigate,
  onOpenStudioGuide,
}: FooterProps) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#0B1220] dark:bg-[#050810] text-slate-300 pt-8 pb-20 md:pb-7 border-t border-slate-200/10 dark:border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 pb-6 border-b border-white/10 items-start">
          {/* Brand & Direct Actions */}
          <div className="md:col-span-5 space-y-2.5">
            <p className="font-display text-lg font-bold text-white tracking-tight">
              {COMPANY_INFO.name}
            </p>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              Portfolios from $20 with{' '}
              <span className="font-mono text-[#93C5FD]">FIRST100</span>, custom price offers, and
              personal client-location visits across Kolkata &amp; remote worldwide.
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
              <a
                href={buildWhatsAppUrl('Hi A&I Consultancy! I want to inquire about your services.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 font-semibold transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                WhatsApp
              </a>
              <a
                href={COMPANY_INFO.googleMapsShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-slate-300 hover:text-white transition-colors whitespace-nowrap"
              >
                <MapPin className="w-3.5 h-3.5 shrink-0 text-[#93C5FD]" aria-hidden="true" />
                Google Maps
              </a>
              <button
                type="button"
                onClick={onOpenStudioGuide}
                className="inline-flex items-center gap-1 text-slate-400 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                Visit Policy
              </button>
            </div>
          </div>

          {/* Pages — Compact 2-Column Aligned Grid */}
          <div className="md:col-span-4 space-y-2.5">
            <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-slate-400">
              Navigate
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs sm:text-[13px]">
              {FOOTER_PAGES.map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.id)}
                    className="text-slate-300 hover:text-white transition-colors cursor-pointer text-left"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Leadership Portfolios & Direct Contact */}
          <div className="md:col-span-3 space-y-2.5">
            <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-slate-400">
              Founders &amp; Contact
            </h3>
            <ul className="space-y-1.5 text-xs sm:text-[13px]">
              <li>
                <a
                  href={FOUNDER_ABOUT.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
                >
                  <Globe className="w-3.5 h-3.5 shrink-0 text-[#93C5FD]" aria-hidden="true" />
                  Ishteaque (Founder)
                  <ExternalLink className="w-3 h-3 opacity-70" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={COFOUNDER_ABOUT.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
                >
                  <Globe className="w-3.5 h-3.5 shrink-0 text-[#93C5FD]" aria-hidden="true" />
                  Zoya (Co-Founder)
                  <ExternalLink className="w-3 h-3 opacity-70" aria-hidden="true" />
                </a>
              </li>
              <li className="pt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400">
                <a
                  href={COMPANY_INFO.phoneHref}
                  className="hover:text-white transition-colors font-mono tabular-nums"
                >
                  {COMPANY_INFO.phoneDisplay}
                </a>
                <span aria-hidden="true">·</span>
                <a
                  href={`mailto:${COMPANY_INFO.email}`}
                  className="hover:text-white transition-colors truncate"
                >
                  {COMPANY_INFO.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Compact Copyright & Top Bar */}
        <div className="pt-4 flex items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            © {new Date().getFullYear()} {COMPANY_INFO.name}. All rights reserved.
          </p>

          <button
            type="button"
            onClick={scrollToTop}
            className="min-h-[34px] px-3 rounded-lg border border-white/10 hover:border-white/25 text-slate-300 hover:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Top
            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}

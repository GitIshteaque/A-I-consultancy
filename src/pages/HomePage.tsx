import { motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Calculator,
  MapPin,
  MessageCircle,
  Tag,
} from 'lucide-react';
import {
  COMPANY_INFO,
  COMPANY_STATS,
  PILLARS_3D,
  buildWhatsAppUrl,
  formatMoney,
  getDiscountedUSD,
  type CurrencyCode,
  type PageId,
  type Pillar3DInfo,
} from '../data/consultancyData';
import { ConsultancyScene3D } from '../components/three/ConsultancyScene3D';

interface HomePageProps {
  isDark: boolean;
  currency: CurrencyCode;
  activeCoupon: string | null;
  onNavigate: (page: PageId) => void;
  onSelectPillar3D: (pillar: Pillar3DInfo) => void;
  onOpenFinder: () => void;
  onUnlockCoupon: (code: string) => void;
}

export function HomePage({
  isDark,
  currency,
  activeCoupon,
  onNavigate,
  onSelectPillar3D,
  onOpenFinder,
  onUnlockCoupon,
}: HomePageProps) {
  const portfolioPrice = formatMoney(getDiscountedUSD(50, activeCoupon || 'FIRST100'), currency);
  const businessWebPrice = formatMoney(getDiscountedUSD(199, activeCoupon || 'FIRST100'), currency);

  return (
    <div className="bg-[#F6F7F9] dark:bg-[#070C16] transition-colors duration-200">
      {/* Section 1: Compact Hero + Expanded Walkable 3D Studio Plaza + 4-Stat Strip */}
      <section className="py-7 sm:py-10 bg-architectural-grid border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            {/* Compact Proposition Column */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-5 py-0.5">
              <div>
                <p className="text-xs font-mono font-semibold text-[#1D4ED8] dark:text-[#60A5FA] flex flex-wrap items-center gap-x-2 gap-y-1 mb-2">
                  <span>60% OFF Code: FIRST100</span>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400 font-sans font-medium">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                    Kolkata Visits &amp; Remote
                  </span>
                </p>

                <h1 className="font-display text-2xl sm:text-3xl lg:text-[2.35rem] font-bold tracking-tight text-[#0B1220] dark:text-white leading-[1.12] [text-wrap:balance]">
                  {COMPANY_INFO.tagline}.
                </h1>

                <p className="mt-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-[54ch]">
                  {COMPANY_INFO.subTagline}
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-2.5">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onNavigate('services')}
                    className="min-h-[44px] px-5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cta-sheen shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    View Pricing &amp; Offers
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </motion.button>

                  <a
                    href={buildWhatsAppUrl(
                      'Hi A&I Consultancy! I want to inquire about your services and the FIRST100 (60% OFF) launch offer.',
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    WhatsApp Us
                  </a>
                </div>
              </div>

              {/* Compact Direct Launch Pricing Summary */}
              <div className="p-3.5 rounded-xl bg-white dark:bg-[#0D1526] border border-slate-200/90 dark:border-slate-800 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                    <Tag className="w-3 h-3 shrink-0" aria-hidden="true" />
                    With Code FIRST100 (60% OFF)
                  </p>
                  <p className="mt-0.5 font-display text-sm sm:text-[15px] font-bold text-[#0B1220] dark:text-white tabular-nums truncate">
                    Portfolio {portfolioPrice} · Business Site {businessWebPrice}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenFinder}
                  className="min-h-[36px] px-3 rounded-lg bg-[#F6F7F9] dark:bg-[#070C16] border border-slate-200 dark:border-slate-700 hover:border-[#1D4ED8] text-xs font-semibold text-[#1D4ED8] dark:text-[#60A5FA] inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
                  Match
                </button>
              </div>
            </div>

            {/* Expanded Walkable 3D Studio with 6 Labeled Endpoints & Auto Insight Pop-Ups */}
            <div className="lg:col-span-7 flex flex-col">
              <ConsultancyScene3D
                variant="hero"
                isDark={isDark}
                onSelectPillar={onSelectPillar3D}
                onNavigate={onNavigate}
                onUnlockCoupon={onUnlockCoupon}
                heightClass="h-[385px] sm:h-[435px] lg:h-full lg:min-h-[450px]"
              />
            </div>
          </div>

          {/* Compact 4-Column Metrics Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 bg-white dark:bg-[#0D1526] border border-slate-200/90 dark:border-slate-800 rounded-xl divide-y lg:divide-y-0 sm:divide-x divide-slate-200/80 dark:divide-slate-800 overflow-hidden">
            {COMPANY_STATS.map((item, idx) => (
              <div
                key={item.label}
                className={`p-3.5 sm:p-4 ${
                  idx % 2 === 1
                    ? 'border-l border-slate-200/80 dark:border-slate-800 sm:border-l-0'
                    : ''
                }`}
              >
                <p className="font-display text-lg sm:text-xl font-bold text-[#0B1220] dark:text-white tabular-nums tracking-tight">
                  {item.value}
                </p>
                <p className="mt-0.5 text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 leading-snug">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 2: Compact 6-Endpoint Quick-Jump Directory (Matches 3D Plaza & About/Jobs Density) */}
      <section className="py-8 sm:py-11 bg-white dark:bg-[#0B1220]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 mb-5">
            <div>
              <p className="text-xs font-mono font-semibold text-[#1D4ED8] dark:text-[#60A5FA] mb-1">
                Everything in One Place
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#0B1220] dark:text-white [text-wrap:balance]">
                Jump directly to pricing, projects, founders, jobs, or WhatsApp.
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              All 6 endpoints are also walkable inside the 3D plaza above.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {PILLARS_3D.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.targetPage)}
                className="group text-left bg-[#F6F7F9] dark:bg-[#0D1526] rounded-xl border border-slate-200/90 dark:border-slate-800 hover:border-[#1D4ED8]/50 dark:hover:border-[#60A5FA]/50 p-4 flex flex-col justify-between gap-3 transition-colors cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-[11px] font-mono text-[#1D4ED8] dark:text-[#60A5FA]">
                      {item.index} · {item.shortLabel}
                    </span>
                    <span className="w-7 h-7 rounded-lg bg-white dark:bg-slate-800 group-hover:bg-[#1D4ED8] text-slate-600 dark:text-slate-300 group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold text-[#0B1220] dark:text-white tracking-tight group-hover:text-[#1D4ED8] dark:group-hover:text-[#60A5FA] transition-colors">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                    {item.summary}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-slate-600 dark:text-slate-300 tabular-nums truncate">
                    {item.metrics[0]?.value}
                  </span>
                  <span className="font-semibold text-[#1D4ED8] dark:text-[#60A5FA] inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    {item.ctaLabel}
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

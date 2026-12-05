import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  Briefcase,
  Building2,
  Check,
  Clock,
  ExternalLink,
  Globe,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Quote,
  Users,
  X,
} from 'lucide-react';
import {
  COFOUNDER_ABOUT,
  COMPANY_INFO,
  COMPANY_SERVICES,
  FOUNDER_ABOUT,
  PRICING_PACKAGES,
  buildDirectWhatsAppUrl,
  buildWhatsAppUrl,
  findCoupon,
  formatMoney,
  getDiscountedUSD,
  type CompanyProject,
  type CompanyService,
  type CurrencyCode,
  type JobOpening,
  type PageId,
  type Pillar3DInfo,
  type Testimonial,
} from '../../data/consultancyData';
import { ResilientImage } from '../ResilientImage';

export type PopupState =
  | { type: 'pillar3d'; item: Pillar3DInfo }
  | { type: 'finder' }
  | { type: 'founderBio' }
  | { type: 'cofounderBio' }
  | { type: 'jobDetail'; item: JobOpening }
  | { type: 'studioGuide' }
  | { type: 'service'; item: CompanyService }
  | { type: 'pricingCompare' }
  | { type: 'project'; item: CompanyProject }
  | { type: 'testimonial'; item: Testimonial }
  | {
      type: 'quoteDispatch';
      payload: {
        name: string;
        email: string;
        phone: string;
        company: string;
        service: string;
        budget: string;
        coupon: string;
        mode: string;
        slot: string;
        message: string;
      };
    }
  | null;

interface PopupHubProps {
  popup: PopupState;
  currency: CurrencyCode;
  activeCoupon: string | null;
  onClose: () => void;
  onNavigate: (page: PageId) => void;
  onRequestQuote: (serviceTitle: string, budgetHint?: string) => void;
  onLaunchDemo?: (project: CompanyProject) => void;
}

export function PopupHub({
  popup,
  currency,
  activeCoupon,
  onClose,
  onNavigate,
  onRequestQuote,
  onLaunchDemo,
}: PopupHubProps) {
  const [finderStage, setFinderStage] = useState<'student' | 'startup' | 'growing'>('student');
  const [finderNeed, setFinderNeed] = useState<'portfolio' | 'web' | 'ai' | 'growth'>('portfolio');

  const appliedCouponObj = findCoupon(activeCoupon);

  useEffect(() => {
    if (!popup) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [popup, onClose]);

  const recommendedService = (() => {
    if (finderNeed === 'portfolio') return COMPANY_SERVICES[0];
    if (finderNeed === 'web') return COMPANY_SERVICES[1];
    if (finderNeed === 'ai') return COMPANY_SERVICES[4];
    return COMPANY_SERVICES[5];
  })();

  const recommendedPackage =
    finderStage === 'student'
      ? PRICING_PACKAGES[0]
      : finderStage === 'startup'
      ? PRICING_PACKAGES[1]
      : PRICING_PACKAGES[2];

  const getHeaderMeta = (): { kicker: string; title: string } => {
    if (!popup) return { kicker: '', title: '' };
    switch (popup.type) {
      case 'pillar3d':
        return {
          kicker: `3D Station ${popup.item.index} · ${popup.item.subtitle}`,
          title: popup.item.title,
        };
      case 'finder':
        return {
          kicker: 'Quick Plan Match · Code FIRST100 (-60%)',
          title: 'Find Your Best Plan & Price',
        };
      case 'founderBio':
        return {
          kicker: 'Leadership Profile · Founder & Managing Director',
          title: FOUNDER_ABOUT.name,
        };
      case 'cofounderBio':
        return {
          kicker: `Leadership Profile · Co-Founder & Head of Marketing (${COFOUNDER_ABOUT.tenure})`,
          title: COFOUNDER_ABOUT.name,
        };
      case 'jobDetail':
        return {
          kicker: `Open Role ${popup.item.index} · ${popup.item.departmentLabel}`,
          title: popup.item.title,
        };
      case 'studioGuide':
        return {
          kicker: 'No Walk-In Office · Client-Location Service Area',
          title: 'Personal Visits & Google Maps Pin',
        };
      case 'service':
        return {
          kicker: `Service ${popup.item.index} · ${popup.item.categoryLabel}`,
          title: popup.item.title,
        };
      case 'pricingCompare':
        return {
          kicker: 'Market Benchmark vs Direct Pricing',
          title: 'Compare All Packages',
        };
      case 'project':
        return {
          kicker: `Project ${popup.item.index} · ${popup.item.category}`,
          title: popup.item.title,
        };
      case 'testimonial':
        return {
          kicker: `Client & Partner Review · ${popup.item.context}`,
          title: popup.item.author,
        };
      case 'quoteDispatch':
        return {
          kicker: 'Quote Ready · Instant WhatsApp or Email',
          title: 'Dispatch Your Project Brief',
        };
    }
  };

  const meta = getHeaderMeta();

  return (
    <AnimatePresence>
      {popup && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={meta.title}
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:p-6"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#070C16]/70 backdrop-blur-sm"
          />

          <motion.div
            initial={{ y: '100%', opacity: 0.85 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0.85 }}
            transition={{ type: 'spring', stiffness: 360, damping: 36 }}
            className="relative z-10 w-full md:max-w-2xl max-h-[88vh] bg-white dark:bg-[#0D1526] text-[#0B1220] dark:text-slate-100 rounded-t-3xl md:rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="md:hidden pt-3 pb-1 flex justify-center shrink-0">
              <span aria-hidden="true" className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
            </div>

            <div className="px-5 sm:px-7 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-start justify-between gap-4 shrink-0">
              <div className="min-w-0">
                <p className="text-xs font-mono text-[#1D4ED8] dark:text-[#60A5FA] truncate">
                  {meta.kicker}
                </p>
                <h3 className="mt-1 font-display text-xl sm:text-2xl font-bold tracking-tight text-[#0B1220] dark:text-white">
                  {meta.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close pop-up"
                className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="overflow-y-auto px-5 sm:px-7 py-5 space-y-5 flex-1">
              {popup.type === 'pillar3d' && (
                <>
                  <p className="text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {popup.item.summary}
                  </p>
                  <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-[#F6F7F9] dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800">
                    {popup.item.metrics.map((m, idx) => (
                      <div key={m.label} className={idx === 1 ? 'pl-3 border-l border-slate-200 dark:border-slate-800' : ''}>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{m.label}</p>
                        <p className="mt-1 font-display text-lg font-bold text-[#0B1220] dark:text-white tabular-nums">
                          {m.value}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                    <a
                      href={buildWhatsAppUrl(
                        `Hi A&I Consultancy! I explored the "${popup.item.title}" 3D station and want to apply FIRST100 (60% OFF).`,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-h-[48px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      WhatsApp About This
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigate('services');
                      }}
                      className="min-h-[48px] px-5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      View Pricing &amp; Offers
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </>
              )}

              {popup.type === 'finder' && (
                <>
                  <div>
                    <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mb-2">
                      Step 01 · Who Are You Building For?
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'student', label: 'Student / Job' },
                        { id: 'startup', label: 'Local / Startup' },
                        { id: 'growing', label: 'Growing Brand' },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setFinderStage(opt.id as typeof finderStage)}
                          className={`min-h-[44px] px-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                            finderStage === opt.id
                              ? 'bg-[#0B1220] dark:bg-white text-white dark:text-[#0B1220] border-[#0B1220] dark:border-white'
                              : 'bg-[#F6F7F9] dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mb-2">
                      Step 02 · What Do You Need?
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { id: 'portfolio', label: '$20 Portfolio / Resume' },
                        { id: 'web', label: 'Business Site / Store' },
                        { id: 'ai', label: 'AI Bot & Automation' },
                        { id: 'growth', label: 'SEO & Digital Ads' },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setFinderNeed(opt.id as typeof finderNeed)}
                          className={`min-h-[44px] px-3 rounded-xl border text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                            finderNeed === opt.id
                              ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                              : 'bg-[#F6F7F9] dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {(() => {
                    const finalUSD = getDiscountedUSD(recommendedPackage.standardPriceUSD, activeCoupon);
                    return (
                      <div className="p-4 sm:p-5 rounded-xl bg-[#F6F7F9] dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 space-y-2">
                        <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#1D4ED8] dark:text-[#60A5FA]">
                          <span>Best Match · {recommendedPackage.name}</span>
                          <span className="tabular-nums font-bold">
                            {formatMoney(finalUSD, currency)}{' '}
                            {appliedCouponObj ? `(${appliedCouponObj.code})` : ''}
                          </span>
                        </div>
                        <h4 className="font-display text-lg font-bold text-[#0B1220] dark:text-white">
                          {recommendedService.title} · {recommendedService.timeline}
                        </h4>
                        <p className="text-xs font-mono text-emerald-700 dark:text-emerald-400">
                          Direct launch rate · Typical agency market rate{' '}
                          {formatMoney(recommendedPackage.marketAnchorUSD, currency)}
                        </p>
                      </div>
                    );
                  })()}

                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <a
                      href={buildWhatsAppUrl(
                        `Hi A&I Consultancy! My quick estimate matched "${recommendedPackage.name}" (${formatMoney(
                          getDiscountedUSD(recommendedPackage.standardPriceUSD, activeCoupon),
                          currency,
                        )}${appliedCouponObj ? ` with ${appliedCouponObj.code}` : ''}).`,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-h-[48px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      Book on WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigate('services');
                      }}
                      className="min-h-[48px] px-5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      Open Calculator &amp; Bid
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </>
              )}

              {popup.type === 'founderBio' && (
                <>
                  <div className="flex items-center gap-3.5 p-3.5 rounded-xl bg-[#F6F7F9] dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <div className="w-16 h-16 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-[#0B1220] shrink-0">
                      <img
                        src={FOUNDER_ABOUT.portraitImage}
                        alt={FOUNDER_ABOUT.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-[50%_28%] scale-[1.35]"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-mono font-semibold text-[#1D4ED8] dark:text-[#60A5FA]">
                        Founder &amp; Managing Director
                      </p>
                      <p className="font-display text-base font-bold text-[#0B1220] dark:text-white truncate">
                        {FOUNDER_ABOUT.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {FOUNDER_ABOUT.specialtyLine}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-3 text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {FOUNDER_ABOUT.founderBio.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {FOUNDER_ABOUT.founderSkills.map((skill) => (
                      <div
                        key={skill.index}
                        className="p-3.5 rounded-xl bg-[#F6F7F9] dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                      >
                        <p className="text-xs font-mono text-[#1D4ED8] dark:text-[#60A5FA]">{skill.index}</p>
                        <p className="mt-0.5 font-display text-sm font-bold text-[#0B1220] dark:text-white">
                          {skill.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                          {skill.description}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <a
                      href={FOUNDER_ABOUT.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-h-[48px] px-4 rounded-xl bg-[#0B1220] dark:bg-white text-white dark:text-[#0B1220] text-sm font-semibold inline-flex items-center justify-center gap-2"
                    >
                      <Globe className="w-4 h-4" aria-hidden="true" />
                      Visit {FOUNDER_ABOUT.websiteDisplay}
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                    <a
                      href={buildWhatsAppUrl(
                        'Hi Ishteaque! I would like to connect regarding a project with A&I Consultancy.',
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[48px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      WhatsApp
                    </a>
                  </div>
                </>
              )}

              {popup.type === 'cofounderBio' && (
                <>
                  <div className="space-y-3 text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {COFOUNDER_ABOUT.bio.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {COFOUNDER_ABOUT.metrics.map((m) => (
                      <div
                        key={m.label}
                        className="p-3 rounded-xl bg-[#F6F7F9] dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                      >
                        <p className="font-display text-lg font-bold text-[#1D4ED8] dark:text-[#60A5FA] tabular-nums">
                          {m.value}
                        </p>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug mt-0.5">
                          {m.label}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {COFOUNDER_ABOUT.corePillars.map((pillar) => (
                      <div
                        key={pillar.index}
                        className="p-3.5 rounded-xl bg-[#F6F7F9] dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                      >
                        <p className="text-xs font-mono text-[#1D4ED8] dark:text-[#60A5FA]">
                          {pillar.index}
                        </p>
                        <p className="mt-0.5 font-display text-sm font-bold text-[#0B1220] dark:text-white">
                          {pillar.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                          {pillar.description}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <a
                      href={COFOUNDER_ABOUT.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-h-[48px] px-4 rounded-xl bg-[#0B1220] dark:bg-white text-white dark:text-[#0B1220] text-sm font-semibold inline-flex items-center justify-center gap-2"
                    >
                      <Globe className="w-4 h-4" aria-hidden="true" />
                      Zoya&apos;s Portfolio
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                    <a
                      href={COFOUNDER_ABOUT.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[48px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold inline-flex items-center justify-center gap-2"
                    >
                      <Linkedin className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" aria-hidden="true" />
                      LinkedIn
                    </a>
                    <a
                      href={buildDirectWhatsAppUrl(
                        COFOUNDER_ABOUT.whatsappNumber,
                        'Hi Zoya! I visited A&I Consultancy and would like to connect.',
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[48px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      WhatsApp
                    </a>
                  </div>
                </>
              )}

              {popup.type === 'jobDetail' && (
                <>
                  <p className="text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {popup.item.summary}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-[#F6F7F9] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
                    <div>
                      <p className="text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                        <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />
                        Format
                      </p>
                      <p className="mt-1 font-semibold text-[#0B1220] dark:text-white">
                        {popup.item.type}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                        Location
                      </p>
                      <p className="mt-1 font-semibold text-[#0B1220] dark:text-white">
                        {popup.item.location}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" aria-hidden="true" />
                        Hiring Lead
                      </p>
                      <p className="mt-1 font-semibold text-[#0B1220] dark:text-white">
                        {popup.item.leadName}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs font-mono text-emerald-700 dark:text-emerald-400">
                    Compensation: {popup.item.compensation}
                  </p>

                  <div>
                    <h4 className="font-display text-sm font-bold text-[#0B1220] dark:text-white mb-2">
                      What You Will Do
                    </h4>
                    <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                      {popup.item.responsibilities.map((r) => (
                        <li key={r} className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-display text-sm font-bold text-[#0B1220] dark:text-white mb-2">
                      What We Look For
                    </h4>
                    <ul className="space-y-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                      {popup.item.requirements.map((req) => (
                        <li key={req}>— {req}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                    <a
                      href={buildDirectWhatsAppUrl(
                        popup.item.whatsappTarget,
                        `Hi ${popup.item.leadName.split(' ')[0]}! I want to apply for "${popup.item.title}" at A&I Consultancy. Here is my background / portfolio:`,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-h-[48px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      Apply to {popup.item.leadName.split(' ')[0]} on WhatsApp
                    </a>
                    <a
                      href={`mailto:${
                        popup.item.whatsappTarget === COFOUNDER_ABOUT.whatsappNumber
                          ? COFOUNDER_ABOUT.email
                          : COMPANY_INFO.email
                      }?subject=${encodeURIComponent(`Job Application: ${popup.item.title}`)}`}
                      className="min-h-[48px] px-5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
                    >
                      <Mail className="w-4 h-4" aria-hidden="true" />
                      Apply via Email
                    </a>
                  </div>
                </>
              )}

              {popup.type === 'studioGuide' && (
                <>
                  <div className="p-4 rounded-xl bg-[#F6F7F9] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3.5">
                    <div className="flex items-start gap-3">
                      <MapPin className="w-5 h-5 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <p className="text-xs font-mono text-[#1D4ED8] dark:text-[#60A5FA]">
                          No Walk-In Office · Client-Location Personal Visits
                        </p>
                        <p className="text-sm font-semibold text-[#0B1220] dark:text-white mt-0.5">
                          We come directly to your home, shop, or office across Kolkata &amp; surrounding areas.
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                          Operating without walk-in office overhead lets us offer 60% lower pricing,
                          $20 student portfolios, and flexible price offers.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                      <Clock className="w-5 h-5 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Consultation Hours</p>
                        <p className="text-sm font-semibold text-[#0B1220] dark:text-white">
                          {COMPANY_INFO.availabilityHours}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <a
                      href={COMPANY_INFO.googleMapsShareUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-h-[46px] px-4 rounded-xl bg-[#0B1220] dark:bg-white text-white dark:text-[#0B1220] text-sm font-semibold inline-flex items-center justify-center gap-2"
                    >
                      <Navigation className="w-4 h-4" aria-hidden="true" />
                      Open Google Maps Pin
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                    <a
                      href={buildWhatsAppUrl(
                        'Hi A&I Consultancy! I would like to schedule a personal visit at my Kolkata location (or an online call).',
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-h-[46px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      Book Visit on WhatsApp
                    </a>
                  </div>
                </>
              )}

              {popup.type === 'service' && (() => {
                const finalUSD = getDiscountedUSD(popup.item.standardPriceUSD, activeCoupon);
                return (
                  <>
                    <p className="text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed">
                      {popup.item.description}
                    </p>
                    <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-[#F6F7F9] dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                      <div>
                        <p className="text-xs font-mono line-through text-slate-400 tabular-nums">
                          Market {formatMoney(popup.item.marketAnchorUSD, currency)}
                        </p>
                        <p className="mt-0.5 font-display text-2xl font-bold text-[#0B1220] dark:text-white tabular-nums">
                          {formatMoney(finalUSD, currency)}{' '}
                          <span className="text-xs font-sans font-normal text-slate-500">
                            {popup.item.billingUnit}
                          </span>
                        </p>
                        <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                          Simple 50% start · 50% launch
                        </p>
                      </div>
                      <div className="pl-3 border-l border-slate-200 dark:border-slate-800">
                        <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                          Delivery Timeline
                        </p>
                        <p className="mt-1 font-mono text-sm font-semibold text-[#1D4ED8] dark:text-[#60A5FA] tabular-nums">
                          {popup.item.timeline}
                        </p>
                        <p className="mt-1 text-[11px] text-emerald-700 dark:text-emerald-400 font-mono">
                          {appliedCouponObj ? `Code ${appliedCouponObj.code} (-${appliedCouponObj.discountPercent}%)` : 'Use FIRST100 for 60% OFF'}
                        </p>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-display text-sm font-bold text-[#0B1220] dark:text-white mb-2.5">
                        Core Capabilities Included
                      </h4>
                      <ul className="space-y-2">
                        {popup.item.features.map((f) => (
                          <li key={f} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300">
                            <Check className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0 mt-0.5" aria-hidden="true" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-display text-sm font-bold text-[#0B1220] dark:text-white mb-2">
                        Final Deliverables
                      </h4>
                      <ul className="space-y-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                        {popup.item.deliverables.map((d) => (
                          <li key={d}>— {d}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <a
                        href={buildWhatsAppUrl(
                          `Hi A&I Consultancy! I want to book "${popup.item.title}" at ${formatMoney(
                            finalUSD,
                            currency,
                          )}${appliedCouponObj ? ` with coupon ${appliedCouponObj.code}` : ''}.`,
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 min-h-[48px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
                      >
                        <MessageCircle className="w-4 h-4" aria-hidden="true" />
                        Book on WhatsApp
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          const title = popup.item.title;
                          onClose();
                          onRequestQuote(
                            title,
                            `${formatMoney(finalUSD, currency)}${
                              appliedCouponObj ? ` (Code: ${appliedCouponObj.code})` : ''
                            }`,
                          );
                        }}
                        className="min-h-[48px] px-5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        Quote / Custom Bid
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </>
                );
              })()}

              {popup.type === 'pricingCompare' && (
                <>
                  <div className="space-y-3">
                    {PRICING_PACKAGES.map((pkg) => {
                      const finalUSD = getDiscountedUSD(pkg.standardPriceUSD, activeCoupon);
                      return (
                        <div
                          key={pkg.id}
                          className={`p-4 rounded-xl border ${
                            pkg.recommended
                              ? 'bg-[#1D4ED8]/[0.05] dark:bg-[#1D4ED8]/15 border-[#1D4ED8]/40'
                              : 'bg-[#F6F7F9] dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                          }`}
                        >
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h4 className="font-display text-base font-bold text-[#0B1220] dark:text-white">
                              {pkg.name}
                            </h4>
                            <div className="flex items-baseline gap-2 tabular-nums">
                              <span className="text-xs font-mono line-through text-slate-400">
                                {formatMoney(pkg.marketAnchorUSD, currency)}
                              </span>
                              <span className="font-display text-lg font-bold text-[#1D4ED8] dark:text-[#60A5FA]">
                                {formatMoney(finalUSD, currency)}
                              </span>
                            </div>
                          </div>
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {pkg.timeline} · {pkg.bestFor}
                          </p>
                          <ul className="mt-3 space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                            {pkg.included.map((item) => (
                              <li key={item} className="flex items-start gap-2">
                                <Check className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0 mt-0.5" aria-hidden="true" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigate('contact');
                    }}
                    className="w-full min-h-[48px] rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    Proceed to Quote &amp; WhatsApp Studio
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </>
              )}

              {popup.type === 'project' && (
                <>
                  {popup.item.image && (
                    <div className="aspect-[16/9] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
                      <ResilientImage
                        src={popup.item.image}
                        alt={popup.item.imageAlt || popup.item.title}
                        fallbackTitle={popup.item.title}
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-[#F6F7F9] dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <div>
                      <p className="font-display text-xl sm:text-2xl font-bold text-[#0B1220] dark:text-white tabular-nums">
                        {popup.item.primaryMetric}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400">
                        {popup.item.primaryMetricLabel}
                      </p>
                    </div>
                    <div className="pl-3 border-l border-slate-200 dark:border-slate-800">
                      <p className="font-display text-xl sm:text-2xl font-bold text-[#1D4ED8] dark:text-[#60A5FA] tabular-nums">
                        {popup.item.secondaryMetric}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400">
                        {popup.item.secondaryMetricLabel}
                      </p>
                    </div>
                    <div className="col-span-2 sm:col-span-1 pt-2 sm:pt-0 sm:pl-3 border-t sm:border-t-0 sm:border-l border-slate-200 dark:border-slate-800">
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Project Investment ({popup.item.duration})
                      </p>
                      <p className="mt-1 font-mono text-xs sm:text-sm font-semibold text-[#0B1220] dark:text-white tabular-nums">
                        {currency === 'INR' ? popup.item.budgetRangeINR : popup.item.budgetRangeUSD}
                      </p>
                    </div>
                  </div>

                  <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-semibold text-[#0B1220] dark:text-slate-200">Stack:</span>
                    {popup.item.techStack.map((tech, idx) => (
                      <span key={tech}>
                        {tech}
                        {idx < popup.item.techStack.length - 1 ? ' · ' : ''}
                      </span>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                      <p className="text-xs font-mono text-slate-500 dark:text-slate-400">Before</p>
                      <p className="mt-1 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                        {popup.item.beforeState}
                      </p>
                    </div>
                    <div className="p-3.5 rounded-xl border border-[#1D4ED8]/30 bg-[#1D4ED8]/[0.04] dark:bg-[#1D4ED8]/10">
                      <p className="text-xs font-mono text-[#1D4ED8] dark:text-[#60A5FA]">After Launch</p>
                      <p className="mt-1 text-xs sm:text-sm text-[#0B1220] dark:text-white">
                        {popup.item.afterState}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-display text-sm font-bold text-[#0B1220] dark:text-white">
                      Delivered Solution — {popup.item.client}
                    </h4>
                    <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {popup.item.solution}
                    </p>
                    <ul className="mt-3 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                      {popup.item.deliverables.map((d) => (
                        <li key={d} className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2.5">
                    {onLaunchDemo && (
                      <button
                        type="button"
                        onClick={() => onLaunchDemo(popup.item)}
                        className="min-h-[48px] px-5 rounded-xl bg-[#0B1220] dark:bg-white text-white dark:text-[#0B1220] hover:opacity-90 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        {popup.item.demoLabel || 'Open Live Demo'}
                        <ExternalLink className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                    <a
                      href={buildWhatsAppUrl(
                        `Hi A&I Consultancy! I want to build something similar to "${popup.item.title}".`,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-h-[48px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      Discuss on WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        const title = popup.item.title;
                        const budget =
                          currency === 'INR' ? popup.item.budgetRangeINR : popup.item.budgetRangeUSD;
                        onClose();
                        onRequestQuote(title, budget);
                      }}
                      className="min-h-[48px] px-5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      Request Quote
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </>
              )}

              {popup.type === 'testimonial' && (
                <>
                  <Quote className="w-7 h-7 text-[#1D4ED8] dark:text-[#60A5FA]" aria-hidden="true" />
                  <blockquote className="font-display text-xl sm:text-2xl font-semibold text-[#0B1220] dark:text-white leading-snug">
                    &ldquo;{popup.item.quote}&rdquo;
                  </blockquote>
                  <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {popup.item.extendedNote}
                  </p>
                  <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-xl bg-[#0B1220] dark:bg-[#1D4ED8] text-white font-display font-bold flex items-center justify-center shrink-0">
                      {popup.item.initials}
                    </div>
                    <div>
                      <p className="font-display font-bold text-[#0B1220] dark:text-white">
                        {popup.item.author}
                      </p>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                        {popup.item.role} · {popup.item.organization}
                      </p>
                    </div>
                  </div>
                </>
              )}

              {popup.type === 'quoteDispatch' && (() => {
                const formattedText = `Hello A&I Consultancy,\n\nName: ${popup.payload.name}\nCompany/College: ${
                  popup.payload.company || 'N/A'
                }\nEmail: ${popup.payload.email}\nPhone: ${
                  popup.payload.phone || 'Not provided'
                }\nService: ${popup.payload.service}\nBudget / Offer: ${
                  popup.payload.budget
                }\nCoupon Code: ${popup.payload.coupon}\nConsultation Mode: ${
                  popup.payload.mode
                }\nTime Window: ${popup.payload.slot}\n\nRequirements:\n${popup.payload.message}`;

                return (
                  <>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      Your structured project brief for{' '}
                      <span className="font-semibold text-[#0B1220] dark:text-white">
                        {COMPANY_INFO.name}
                      </span>{' '}
                      is ready. Send it immediately on WhatsApp for fastest confirmation or dispatch via email.
                    </p>
                    <div className="p-4 rounded-xl bg-[#F6F7F9] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm space-y-2">
                      <div className="flex justify-between gap-3">
                        <span className="text-slate-500">Contact</span>
                        <span className="font-semibold text-right">
                          {popup.payload.name}
                          {popup.payload.company ? ` (${popup.payload.company})` : ''}
                        </span>
                      </div>
                      <div className="flex justify-between gap-3">
                        <span className="text-slate-500">Service</span>
                        <span className="font-semibold text-right">{popup.payload.service}</span>
                      </div>
                      <div className="flex justify-between gap-3">
                        <span className="text-slate-500">Budget / Bid</span>
                        <span className="font-mono font-semibold text-right tabular-nums">
                          {popup.payload.budget}
                        </span>
                      </div>
                      <div className="flex justify-between gap-3">
                        <span className="text-slate-500">Coupon</span>
                        <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                          {popup.payload.coupon}
                        </span>
                      </div>
                      <div className="flex justify-between gap-3">
                        <span className="text-slate-500">Format</span>
                        <span className="font-semibold text-right">
                          {popup.payload.mode} · {popup.payload.slot}
                        </span>
                      </div>
                      <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                        <p className="text-slate-500 mb-1">Details</p>
                        <p className="text-slate-700 dark:text-slate-300">{popup.payload.message}</p>
                      </div>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <a
                        href={buildWhatsAppUrl(formattedText)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 min-h-[48px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
                      >
                        <MessageCircle className="w-4 h-4" aria-hidden="true" />
                        Send on WhatsApp
                      </a>
                      <a
                        href={`mailto:${COMPANY_INFO.email}?subject=${encodeURIComponent(
                          `Quote Request: ${popup.payload.service} — ${popup.payload.name}`,
                        )}&body=${encodeURIComponent(formattedText)}`}
                        className="min-h-[48px] px-4 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
                      >
                        <Mail className="w-4 h-4" aria-hidden="true" />
                        Email
                      </a>
                      <a
                        href={COMPANY_INFO.phoneHref}
                        className="min-h-[48px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold inline-flex items-center justify-center gap-2"
                      >
                        <Phone className="w-4 h-4" aria-hidden="true" />
                        Call
                      </a>
                    </div>
                  </>
                );
              })()}
            </div>

            <div className="px-5 sm:px-7 py-3 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 pb-safe flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 shrink-0">
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" aria-hidden="true" />
                {COMPANY_INFO.name} · Client-Location Visits &amp; Remote
              </span>
              <button
                type="button"
                onClick={onClose}
                className="font-semibold text-slate-700 dark:text-slate-200 hover:text-[#1D4ED8] cursor-pointer py-1 px-2"
              >
                Dismiss
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

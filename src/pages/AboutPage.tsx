import {
  ArrowRight,
  Briefcase,
  ExternalLink,
  Globe,
  Linkedin,
  MapPin,
  MessageCircle,
  User,
} from 'lucide-react';
import {
  COFOUNDER_ABOUT,
  COMPANY_FEATURES,
  COMPANY_INFO,
  FOUNDER_ABOUT,
  buildDirectWhatsAppUrl,
  buildWhatsAppUrl,
  type PageId,
} from '../data/consultancyData';
import { ResilientImage } from '../components/ResilientImage';

interface AboutPageProps {
  onNavigate: (page: PageId) => void;
  onOpenFounderBio: () => void;
  onOpenCofounderBio: () => void;
  onOpenStudioGuide: () => void;
}

export function AboutPage({
  onNavigate,
  onOpenFounderBio,
  onOpenCofounderBio,
  onOpenStudioGuide,
}: AboutPageProps) {
  return (
    <div className="bg-[#F6F7F9] dark:bg-[#070C16] transition-colors duration-200">
      {/* Section 1: Compact Leadership Spotlight (Founder & Managing Director + Co-Founder & Head of Marketing) */}
      <section className="py-7 sm:py-11 bg-architectural-grid border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Compact Intro Row */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-mono font-semibold text-[#1D4ED8] dark:text-[#60A5FA] mb-1">
                About {COMPANY_INFO.name} · Kolkata &amp; Remote
              </p>
              <h1 className="font-display text-2xl sm:text-3xl lg:text-[2.15rem] font-bold tracking-tight text-[#0B1220] dark:text-white leading-tight [text-wrap:balance]">
                Lean digital consultancy led directly by our Founder &amp; Co-Founder.
              </h1>
              <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-[64ch]">
                No walk-in office overhead means fair Indian-market pricing, $20 student portfolios,
                direct WhatsApp communication, and personal client-location visits across Kolkata.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('services')}
                className="min-h-[40px] px-4 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                Services &amp; Pricing
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('jobs')}
                className="min-h-[40px] px-3.5 rounded-xl bg-[#0B1220] dark:bg-white text-white dark:text-[#0B1220] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />
                Join / Intern
              </button>
              <button
                type="button"
                onClick={onOpenStudioGuide}
                className="min-h-[40px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1526] text-xs font-semibold text-[#0B1220] dark:text-slate-100 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <MapPin className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" aria-hidden="true" />
                Visit Map
              </button>
            </div>
          </div>

          {/* Side-by-Side Leadership Cards — Clear Founder/Director & Co-Founder Visibility */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
            {/* Card 1: Ishteaque Ahmed Ishaqui — Founder & Managing Director */}
            <article className="bg-white dark:bg-[#0D1526] rounded-2xl border border-slate-200/90 dark:border-slate-800 p-5 flex flex-col justify-between gap-4">
              <div className="space-y-4">
                {/* Compact Identity Header */}
                <div className="flex items-center gap-3.5">
                  <div className="w-16 h-16 sm:w-[76px] sm:h-[76px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-[#0B1220] shrink-0">
                    <ResilientImage
                      src={FOUNDER_ABOUT.portraitImage}
                      alt={FOUNDER_ABOUT.name}
                      fallbackTitle={FOUNDER_ABOUT.name}
                      loading="eager"
                      className="w-full h-full object-cover object-[50%_28%] scale-[1.35]"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-mono font-semibold text-[#1D4ED8] dark:text-[#60A5FA]">
                      Founder &amp; Managing Director
                    </p>
                    <h2 className="font-display text-lg sm:text-xl font-bold text-[#0B1220] dark:text-white tracking-tight truncate">
                      {FOUNDER_ABOUT.name}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {FOUNDER_ABOUT.specialtyLine}
                    </p>
                  </div>
                </div>

                {/* Concise Skills-First Bio */}
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Founder &amp; Managing Director of {COMPANY_INFO.name}. Leads full-stack web &amp;
                  mobile engineering, AI automation, and practical digital strategy—delivering fast,
                  high-craft builds for startups, local businesses, and students.
                </p>

                {/* Compact 2x2 Expertise Grid */}
                <div className="grid grid-cols-2 gap-2.5">
                  {FOUNDER_ABOUT.founderSkills.map((skill) => (
                    <div
                      key={skill.index}
                      className="p-3 rounded-xl bg-[#F6F7F9] dark:bg-[#070C16] border border-slate-200/70 dark:border-slate-800"
                    >
                      <p className="font-display text-xs sm:text-[13px] font-bold text-[#0B1220] dark:text-white leading-snug">
                        {skill.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                        {skill.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Compact Action Row */}
              <div className="pt-3.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
                <a
                  href={FOUNDER_ABOUT.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[40px] px-3.5 rounded-xl bg-[#0B1220] dark:bg-white text-white dark:text-[#0B1220] text-xs font-semibold inline-flex items-center gap-1.5 hover:opacity-90 whitespace-nowrap"
                >
                  <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                  {FOUNDER_ABOUT.websiteDisplay}
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
                <a
                  href={buildWhatsAppUrl(
                    'Hi Ishteaque! I visited A&I Consultancy and would like to discuss a project.',
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[40px] px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  WhatsApp
                </a>
                <button
                  type="button"
                  onClick={onOpenFounderBio}
                  className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#1D4ED8] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <User className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" aria-hidden="true" />
                  Full Profile
                </button>
              </div>
            </article>

            {/* Card 2: Zoya Naushad — Co-Founder & Head of Marketing */}
            <article className="bg-white dark:bg-[#0D1526] rounded-2xl border border-slate-200/90 dark:border-slate-800 p-5 flex flex-col justify-between gap-4">
              <div className="space-y-4">
                {/* Compact Identity Header */}
                <div className="flex items-center gap-3.5">
                  <div className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl bg-[#0B1220] dark:bg-[#1D4ED8] text-white font-display text-xl font-bold flex items-center justify-center shrink-0">
                    {COFOUNDER_ABOUT.initials}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-mono font-semibold text-[#1D4ED8] dark:text-[#60A5FA]">
                      Co-Founder &amp; Head of Marketing · {COFOUNDER_ABOUT.tenure}
                    </p>
                    <h2 className="font-display text-lg sm:text-xl font-bold text-[#0B1220] dark:text-white tracking-tight truncate">
                      {COFOUNDER_ABOUT.name}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {COFOUNDER_ABOUT.specialtyLine}
                    </p>
                  </div>
                </div>

                {/* Concise Bio */}
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Leads marketing campaigns, outbound sales advisory, CRM pipelines, and client
                  onboarding at {COMPANY_INFO.name}. Previously handled 300+ daily calls at Woodrock
                  Infotech; pairs customer empathy with Excel BI &amp; Tally analytics.
                </p>

                {/* Compact 4-Metric Strip Matching Zoya's Portfolio */}
                <div className="grid grid-cols-4 gap-2">
                  {COFOUNDER_ABOUT.metrics.map((m) => (
                    <div
                      key={m.label}
                      className="p-2.5 rounded-xl bg-[#F6F7F9] dark:bg-[#070C16] border border-slate-200/70 dark:border-slate-800 text-center"
                    >
                      <p className="font-display text-sm sm:text-base font-bold text-[#1D4ED8] dark:text-[#60A5FA] tabular-nums">
                        {m.value}
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5 line-clamp-2">
                        {m.label}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Compact 2x2 Focus Areas */}
                <div className="grid grid-cols-2 gap-2.5">
                  {COFOUNDER_ABOUT.corePillars.map((pillar) => (
                    <div
                      key={pillar.index}
                      className="p-3 rounded-xl bg-[#F6F7F9] dark:bg-[#070C16] border border-slate-200/70 dark:border-slate-800"
                    >
                      <p className="font-display text-xs sm:text-[13px] font-bold text-[#0B1220] dark:text-white leading-snug">
                        {pillar.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                        {pillar.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Compact Action Row */}
              <div className="pt-3.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
                <a
                  href={COFOUNDER_ABOUT.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[40px] px-3.5 rounded-xl bg-[#0B1220] dark:bg-white text-white dark:text-[#0B1220] text-xs font-semibold inline-flex items-center gap-1.5 hover:opacity-90 whitespace-nowrap"
                >
                  <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                  Zoya&apos;s Portfolio
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
                <a
                  href={buildDirectWhatsAppUrl(
                    COFOUNDER_ABOUT.whatsappNumber,
                    'Hi Zoya! I found your profile on A&I Consultancy and would like to connect.',
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[40px] px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  WhatsApp
                </a>
                <a
                  href={COFOUNDER_ABOUT.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#1D4ED8] inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Linkedin className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" aria-hidden="true" />
                  LinkedIn
                </a>
                <button
                  type="button"
                  onClick={onOpenCofounderBio}
                  className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#1D4ED8] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <User className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" aria-hidden="true" />
                  Full Profile
                </button>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Section 2: Compact 4-Column Company Operating Principles */}
      <section className="py-8 sm:py-11 bg-white dark:bg-[#0B1220]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-5">
            <p className="text-xs font-mono font-semibold text-[#1D4ED8] dark:text-[#60A5FA] mb-1">
              How {COMPANY_INFO.name} Works
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#0B1220] dark:text-white">
              Direct leadership, lean costs, and fast execution.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {COMPANY_FEATURES.map((item) => (
              <div
                key={item.index}
                className="p-4 rounded-xl bg-[#F6F7F9] dark:bg-[#0D1526] border border-slate-200/80 dark:border-slate-800"
              >
                <p className="font-mono text-[11px] text-[#1D4ED8] dark:text-[#60A5FA]">{item.index}</p>
                <h3 className="mt-1 font-display text-sm font-bold text-[#0B1220] dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

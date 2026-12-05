import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  BarChart3,
  Briefcase,
  ExternalLink,
  MessageSquareQuote,
  Quote,
} from 'lucide-react';
import {
  COFOUNDER_ABOUT,
  COFOUNDER_WORK_HIGHLIGHTS,
  COMPANY_PROJECTS,
  TESTIMONIALS,
  type CompanyProject,
  type CurrencyCode,
  type PageId,
  type Pillar3DInfo,
  type Testimonial,
} from '../data/consultancyData';
import { ConsultancyScene3D } from '../components/three/ConsultancyScene3D';
import { ResilientImage } from '../components/ResilientImage';

interface WorkLabPageProps {
  isDark: boolean;
  currency: CurrencyCode;
  onNavigate: (page: PageId) => void;
  onSelectPillar3D: (pillar: Pillar3DInfo) => void;
  onSelectProject: (project: CompanyProject) => void;
  onLaunchDemo: (project: CompanyProject) => void;
  onSelectTestimonial: (testimonial: Testimonial) => void;
  onUnlockCoupon: (code: string) => void;
}

type WorkTab = 'projects' | 'bi' | 'reviews';

const PROJECT_FILTERS = [
  { id: 'all', label: `All (${COMPANY_PROJECTS.length})` },
  { id: 'automation', label: 'Automation' },
  { id: 'software', label: 'Software' },
  { id: 'marketing', label: 'Marketing' },
  { id: 'consulting', label: 'Consulting' },
] as const;

export function WorkLabPage({
  isDark,
  currency,
  onNavigate,
  onSelectPillar3D,
  onSelectProject,
  onLaunchDemo,
  onSelectTestimonial,
  onUnlockCoupon,
}: WorkLabPageProps) {
  const [activeTab, setActiveTab] = useState<WorkTab>('projects');
  const [filter, setFilter] = useState<'all' | 'automation' | 'software' | 'marketing' | 'consulting'>('all');

  const filteredProjects =
    filter === 'all'
      ? COMPANY_PROJECTS
      : COMPANY_PROJECTS.filter((p) => p.filterKey === filter);

  return (
    <div className="bg-[#F6F7F9] dark:bg-[#070C16] transition-colors duration-200">
      {/* Section 1: Compact Header + Expanded Walkable 3D Plaza & Game */}
      <section className="py-7 sm:py-10 bg-architectural-grid border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
            <div className="max-w-2xl">
              <p className="text-xs font-mono font-semibold text-[#1D4ED8] dark:text-[#60A5FA] mb-1">
                Work &amp; 3D Studio Plaza
              </p>
              <h1 className="font-display text-2xl sm:text-3xl lg:text-[2.15rem] font-bold tracking-tight text-[#0B1220] dark:text-white leading-tight [text-wrap:balance]">
                Completed projects, live BI decks &amp; walkable 3D studio.
              </h1>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Walk around all 6 endpoints for automatic insights, play the 3D Game for 60% OFF, or switch tabs below.
              </p>
            </div>

            <a
              href={COFOUNDER_ABOUT.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[38px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1526] text-[#0B1220] dark:text-white hover:border-[#1D4ED8] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap self-start md:self-auto"
            >
              Zoya&apos;s Live BI Portfolio
              <ExternalLink className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" aria-hidden="true" />
            </a>
          </div>

          <ConsultancyScene3D
            variant="lab"
            isDark={isDark}
            onSelectPillar={onSelectPillar3D}
            onNavigate={onNavigate}
            onUnlockCoupon={onUnlockCoupon}
            heightClass="h-[355px] sm:h-[415px] lg:h-[445px]"
          />
        </div>
      </section>

      {/* Section 2: Compact 3-Tab Showcase Workspace (Eliminates vertical sprawl) */}
      <section className="py-7 sm:py-10 bg-white dark:bg-[#0B1220]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          {/* Primary 3-Tab Switcher */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Work sections"
              className="grid grid-cols-3 gap-1 p-1 bg-[#F6F7F9] dark:bg-[#0D1526] border border-slate-200 dark:border-slate-800 rounded-xl max-w-xl w-full"
            >
              {[
                { id: 'projects' as WorkTab, label: `Projects (${COMPANY_PROJECTS.length})`, icon: Briefcase },
                { id: 'bi' as WorkTab, label: 'Live BI (4)', icon: BarChart3 },
                { id: 'reviews' as WorkTab, label: 'Reviews (4)', icon: MessageSquareQuote },
              ].map((tab) => {
                const Icon = tab.icon;
                const isSelected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    type="button"
                    aria-selected={isSelected}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative min-h-[40px] px-3 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? 'text-white dark:text-[#0B1220]'
                        : 'text-slate-600 dark:text-slate-400 hover:text-[#0B1220] dark:hover:text-white'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="workWorkspaceTab"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-lg bg-[#0B1220] dark:bg-white"
                      />
                    )}
                    <Icon className="w-3.5 h-3.5 relative z-10 shrink-0 hidden sm:block" aria-hidden="true" />
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {activeTab === 'projects' && (
              <div
                role="tablist"
                aria-label="Filter projects by domain"
                className="flex items-center gap-1.5 overflow-x-auto no-scrollbar"
              >
                {PROJECT_FILTERS.map((tab) => {
                  const selected = filter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      role="tab"
                      type="button"
                      aria-selected={selected}
                      onClick={() => setFilter(tab.id)}
                      className={`min-h-[34px] px-3 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        selected
                          ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                          : 'bg-[#F6F7F9] dark:bg-[#0D1526] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-[#1D4ED8]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* TAB 1: Completed Flagship Projects */}
          {activeTab === 'projects' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredProjects.map((project) => (
                <div
                  key={project.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => onSelectProject(project)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectProject(project);
                    }
                  }}
                  className="group text-left bg-[#F6F7F9] dark:bg-[#0D1526] rounded-xl border border-slate-200/90 dark:border-slate-800 hover:border-[#1D4ED8]/50 dark:hover:border-[#60A5FA]/50 overflow-hidden flex flex-col justify-between transition-colors cursor-pointer"
                >
                  <div>
                    {project.image && (
                      <div className="aspect-[16/7] w-full overflow-hidden border-b border-slate-200/80 dark:border-slate-800">
                        <ResilientImage
                          src={project.image}
                          alt={project.imageAlt || project.title}
                          fallbackTitle={project.title}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300 ease-out"
                        />
                      </div>
                    )}

                    <div className="p-4">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-[11px] font-mono text-[#1D4ED8] dark:text-[#60A5FA]">
                          {project.index} · {project.category} · {project.duration}
                        </span>
                        <span className="w-7 h-7 rounded-lg bg-white dark:bg-slate-800 group-hover:bg-[#1D4ED8] text-slate-600 dark:text-slate-300 group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                      </div>

                      <h2 className="font-display text-base sm:text-lg font-bold text-[#0B1220] dark:text-white tracking-tight group-hover:text-[#1D4ED8] dark:group-hover:text-[#60A5FA] transition-colors">
                        {project.title}
                      </h2>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {project.client} ·{' '}
                        <span className="font-mono text-[#0B1220] dark:text-slate-200 tabular-nums">
                          {currency === 'INR' ? project.budgetRangeINR : project.budgetRangeUSD}
                        </span>
                      </p>
                      <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                        {project.solution}
                      </p>
                    </div>
                  </div>

                  <div className="px-4 pb-4 space-y-3">
                    <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 grid grid-cols-2 gap-3">
                      <div>
                        <p className="font-display text-lg sm:text-xl font-bold text-[#0B1220] dark:text-white tabular-nums">
                          {project.primaryMetric}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                          {project.primaryMetricLabel}
                        </p>
                      </div>
                      <div className="pl-3 border-l border-slate-200/80 dark:border-slate-800">
                        <p className="font-display text-lg sm:text-xl font-bold text-[#1D4ED8] dark:text-[#60A5FA] tabular-nums">
                          {project.secondaryMetric}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                          {project.secondaryMetricLabel}
                        </p>
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        Click card for case study
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onLaunchDemo(project);
                        }}
                        className="min-h-[34px] px-3 rounded-lg bg-[#0B1220] dark:bg-white text-white dark:text-[#0B1220] hover:opacity-90 text-xs font-semibold inline-flex items-center gap-1.5 transition-opacity whitespace-nowrap cursor-pointer"
                      >
                        {project.demoLabel || 'Open Live Demo'}
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 2: Live Marketing, Sales & BI Dashboards — Led by Co-Founder Zoya Naushad */}
          {activeTab === 'bi' && (
            <div className="space-y-3.5">
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                Live CRM playbooks, SLA analytics, Tally trackers, and 3D decks led by Co-Founder &amp; Head of Marketing{' '}
                <span className="font-semibold text-[#0B1220] dark:text-white">{COFOUNDER_ABOUT.name}</span>.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {COFOUNDER_WORK_HIGHLIGHTS.map((item) => (
                  <div
                    key={item.id}
                    className="bg-[#F6F7F9] dark:bg-[#0D1526] rounded-xl border border-slate-200/90 dark:border-slate-800 p-4 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <span className="text-[11px] font-mono text-[#1D4ED8] dark:text-[#60A5FA]">
                          {item.index} · {item.tag}
                        </span>
                        <span className="font-display text-lg font-bold text-[#0B1220] dark:text-white tabular-nums shrink-0">
                          {item.metric}
                        </span>
                      </div>

                      <h2 className="font-display text-base font-bold text-[#0B1220] dark:text-white tracking-tight">
                        {item.title}
                      </h2>
                      <p className="mt-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                        {item.metricLabel}
                      </p>
                      <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                        {item.summary}
                      </p>
                    </div>

                    <div className="pt-2.5 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        Lead: {COFOUNDER_ABOUT.name}
                      </span>
                      <a
                        href={item.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[34px] px-3 rounded-lg bg-[#0B1220] dark:bg-white text-white dark:text-[#0B1220] hover:opacity-90 text-xs font-semibold inline-flex items-center gap-1.5 transition-opacity whitespace-nowrap"
                      >
                        {item.ctaLabel}
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: Client & Partner Reviews */}
          {activeTab === 'reviews' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {TESTIMONIALS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTestimonial(item)}
                  className="group text-left bg-[#F6F7F9] dark:bg-[#0D1526] rounded-xl border border-slate-200/90 dark:border-slate-800 hover:border-[#1D4ED8]/50 dark:hover:border-[#60A5FA]/50 p-4 sm:p-5 flex flex-col justify-between gap-4 transition-colors cursor-pointer"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <Quote className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" aria-hidden="true" />
                      <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        {item.context}
                      </span>
                    </div>
                    <blockquote className="text-xs sm:text-sm font-medium text-[#0B1220] dark:text-slate-100 leading-relaxed">
                      &ldquo;{item.quote}&rdquo;
                    </blockquote>
                  </div>

                  <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-[#0B1220] dark:bg-[#1D4ED8] text-white font-display text-xs font-bold flex items-center justify-center shrink-0">
                        {item.initials}
                      </div>
                      <div className="min-w-0">
                        <p className="font-display text-sm font-bold text-[#0B1220] dark:text-white truncate">
                          {item.author}
                        </p>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                          {item.role} · {item.organization}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-[#1D4ED8] dark:text-[#60A5FA] whitespace-nowrap shrink-0">
                      Read
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

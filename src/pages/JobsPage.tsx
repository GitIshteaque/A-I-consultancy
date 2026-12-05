import { useState } from 'react';
import {
  ArrowUpRight,
  Briefcase,
  Check,
  GraduationCap,
  Laptop,
  MapPin,
  MessageCircle,
  Send,
  Sparkles,
} from 'lucide-react';
import {
  COMPANY_INFO,
  JOB_OPENINGS,
  buildDirectWhatsAppUrl,
  buildWhatsAppUrl,
  type JobOpening,
} from '../data/consultancyData';

interface JobsPageProps {
  onSelectJob: (job: JobOpening) => void;
}

const OPPORTUNITY_TRACKS = [
  {
    id: 'internship',
    icon: GraduationCap,
    kicker: 'For College Students',
    title: 'Get Your First Internship',
    description:
      'No prior job experience required. Work on real live client websites, marketing, Excel/BI, or AI projects with mentorship, certificate & performance stipend.',
    presetRole: 'College Student — First Internship (Live Projects + Certificate)',
  },
  {
    id: 'freelance',
    icon: Laptop,
    kicker: 'Flexible Per-Project',
    title: 'Freelancing With Us',
    description:
      'Join our remote freelance network for React/Web dev, Figma UI/UX, video/social content, or sales referrals with clear milestone payouts.',
    presetRole: 'Freelancer — Project-Based Collaboration',
  },
  {
    id: 'team',
    icon: Briefcase,
    kicker: 'Part-Time & Growth',
    title: 'Core & Sales Roles',
    description:
      'Work closely with Ishteaque (Tech) and Zoya (Marketing & Sales) on recurring client retainers, outbound outreach, and business operations.',
    presetRole: 'Part-Time / Core Team Member',
  },
];

export function JobsPage({ onSelectJob }: JobsPageProps) {
  const [applicantName, setApplicantName] = useState('');
  const [applicantTrack, setApplicantTrack] = useState<string>(OPPORTUNITY_TRACKS[0].presetRole);
  const [applicantSkills, setApplicantSkills] = useState('');
  const [applicantLink, setApplicantLink] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [readyMessage, setReadyMessage] = useState<string | null>(null);

  const handleSelectTrack = (roleLabel: string) => {
    setApplicantTrack(roleLabel);
    setReadyMessage(null);
    document.getElementById('quick-apply-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleQuickApplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (applicantName.trim().length < 2) {
      setFormError('Please enter your name.');
      setReadyMessage(null);
      return;
    }
    if (applicantSkills.trim().length < 5) {
      setFormError('Briefly mention your skills, college/year, or what you want to work on.');
      setReadyMessage(null);
      return;
    }
    setFormError(null);
    setReadyMessage(
      `Hi A&I Consultancy! Quick Application:\n• Name: ${applicantName.trim()}\n• Track / Role: ${applicantTrack}\n• Skills / Background: ${applicantSkills.trim()}\n• Portfolio / LinkedIn / Resume: ${
        applicantLink.trim() || 'Will share on WhatsApp'
      }`,
    );
  };

  return (
    <div className="bg-[#F6F7F9] dark:bg-[#070C16] transition-colors duration-200">
      {/* Compact Hero + 3 Tracks + Quick Apply Side-by-Side */}
      <section className="py-7 sm:py-11 bg-architectural-grid border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Compact Intro + 3 Tracks (First Internship, Freelancing, Core) */}
            <div className="lg:col-span-7 space-y-5">
              <div>
                <p className="text-xs font-mono font-semibold text-[#1D4ED8] dark:text-[#60A5FA] mb-1">
                  Jobs · Freelancing · First Internships (Remote &amp; Kolkata)
                </p>
                <h1 className="font-display text-2xl sm:text-3xl lg:text-[2.15rem] font-bold tracking-tight text-[#0B1220] dark:text-white leading-tight [text-wrap:balance]">
                  Work with {COMPANY_INFO.name} — Quick Apply in 30 seconds.
                </h1>
                <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-[60ch]">
                  Open to college students looking for their first real internship, independent
                  freelancers, and part-time builders across Tech, Marketing, Sales, Design &amp; BI.
                </p>
              </div>

              {/* 3 Compact Opportunity Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {OPPORTUNITY_TRACKS.map((track) => {
                  const Icon = track.icon;
                  const isSelected = applicantTrack === track.presetRole;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => handleSelectTrack(track.presetRole)}
                      className={`text-left p-4 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between gap-2.5 ${
                        isSelected
                          ? 'bg-[#0B1220] dark:bg-[#111B33] text-white border-[#1D4ED8]'
                          : 'bg-white dark:bg-[#0D1526] text-[#0B1220] dark:text-white border-slate-200 dark:border-slate-800 hover:border-[#1D4ED8]/60'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span
                            className={`text-[11px] font-mono font-semibold ${
                              isSelected ? 'text-[#93C5FD]' : 'text-[#1D4ED8] dark:text-[#60A5FA]'
                            }`}
                          >
                            {track.kicker}
                          </span>
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              isSelected ? 'text-[#93C5FD]' : 'text-[#1D4ED8] dark:text-[#60A5FA]'
                            }`}
                            aria-hidden="true"
                          />
                        </div>
                        <h2 className="font-display text-sm sm:text-[15px] font-bold leading-snug">
                          {track.title}
                        </h2>
                        <p
                          className={`mt-1 text-xs leading-relaxed ${
                            isSelected ? 'text-slate-300' : 'text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {track.description}
                        </p>
                      </div>
                      <span
                        className={`text-[11px] font-semibold ${
                          isSelected ? 'text-emerald-400' : 'text-[#1D4ED8] dark:text-[#60A5FA]'
                        }`}
                      >
                        {isSelected ? 'Selected in Quick Apply ✓' : 'Select Track →'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* College First-Internship Promise Bar */}
              <div className="p-4 rounded-xl bg-white dark:bg-[#0D1526] border border-slate-200/90 dark:border-slate-800 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#0B1220] dark:text-white">
                  <Sparkles className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" aria-hidden="true" />
                  Student-Friendly:
                </span>
                <span className="inline-flex items-center gap-1">
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  First internship welcome
                </span>
                <span className="inline-flex items-center gap-1">
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  Real client portfolio credit
                </span>
                <span className="inline-flex items-center gap-1">
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  Internship certificate + stipend
                </span>
              </div>
            </div>

            {/* Right Column: Immediate Quick Apply Card */}
            <div
              id="quick-apply-form"
              className="lg:col-span-5 bg-white dark:bg-[#0D1526] rounded-2xl border border-slate-200/90 dark:border-slate-800 p-5"
            >
              <div className="pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
                <h2 className="font-display text-lg font-bold text-[#0B1220] dark:text-white">
                  Quick Apply
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Apply for your first internship, freelance project, or open role via WhatsApp.
                </p>
              </div>

              <form onSubmit={handleQuickApplySubmit} className="space-y-3">
                <div>
                  <label
                    htmlFor="qa-name"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Your Name
                  </label>
                  <input
                    id="qa-name"
                    type="text"
                    value={applicantName}
                    onChange={(e) => {
                      setApplicantName(e.target.value);
                      setReadyMessage(null);
                    }}
                    placeholder="Full name"
                    className="w-full min-h-[42px] px-3 rounded-xl bg-[#F6F7F9] dark:bg-[#070C16] border border-slate-200 dark:border-slate-700 text-sm text-[#0B1220] dark:text-white focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="qa-track"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Track / Role
                  </label>
                  <select
                    id="qa-track"
                    value={applicantTrack}
                    onChange={(e) => {
                      setApplicantTrack(e.target.value);
                      setReadyMessage(null);
                    }}
                    className="w-full min-h-[42px] px-3 rounded-xl bg-[#F6F7F9] dark:bg-[#070C16] border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-[#0B1220] dark:text-white focus:outline-none focus:border-[#1D4ED8]"
                  >
                    {OPPORTUNITY_TRACKS.map((t) => (
                      <option key={t.id} value={t.presetRole}>
                        {t.presetRole}
                      </option>
                    ))}
                    {JOB_OPENINGS.map((j) => (
                      <option key={j.id} value={j.title}>
                        Role: {j.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="qa-skills"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Skills / College &amp; Year
                  </label>
                  <textarea
                    id="qa-skills"
                    rows={2}
                    value={applicantSkills}
                    onChange={(e) => {
                      setApplicantSkills(e.target.value);
                      setReadyMessage(null);
                    }}
                    placeholder="e.g. 2nd-year B.Com student looking for first marketing/Excel internship, OR React freelancer..."
                    className="w-full p-3 rounded-xl bg-[#F6F7F9] dark:bg-[#070C16] border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-[#0B1220] dark:text-white focus:outline-none focus:border-[#1D4ED8] resize-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="qa-link"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Resume / LinkedIn / GitHub Link{' '}
                    <span className="text-slate-400 font-normal">(optional)</span>
                  </label>
                  <input
                    id="qa-link"
                    type="text"
                    value={applicantLink}
                    onChange={(e) => {
                      setApplicantLink(e.target.value);
                      setReadyMessage(null);
                    }}
                    placeholder="https://..."
                    className="w-full min-h-[42px] px-3 rounded-xl bg-[#F6F7F9] dark:bg-[#070C16] border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-[#0B1220] dark:text-white focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>

                {formError && (
                  <p className="text-xs text-red-600 dark:text-red-400 font-medium">{formError}</p>
                )}

                {readyMessage ? (
                  <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800 space-y-2.5">
                    <p className="text-xs font-semibold text-emerald-900 dark:text-emerald-200">
                      Ready to send! Choose WhatsApp (fastest) or Email:
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <a
                        href={buildWhatsAppUrl(readyMessage)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[42px] px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                      >
                        <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        WhatsApp
                      </a>
                      <a
                        href={`mailto:${COMPANY_INFO.email}?subject=${encodeURIComponent(
                          `Quick Apply: ${applicantTrack} — ${applicantName.trim()}`,
                        )}&body=${encodeURIComponent(readyMessage)}`}
                        className="min-h-[42px] px-3 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                      >
                        <Send className="w-3.5 h-3.5" aria-hidden="true" />
                        Email
                      </a>
                    </div>
                  </div>
                ) : (
                  <button
                    type="submit"
                    className="w-full min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    Quick Apply Now
                  </button>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Compact Open Roles List (With 1-Tap Quick Apply & Details Sheet) */}
      <section className="py-8 sm:py-11 bg-white dark:bg-[#0B1220]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
            <div>
              <p className="text-xs font-mono font-semibold text-[#1D4ED8] dark:text-[#60A5FA] mb-1">
                Active Openings · Freelance &amp; Internships
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#0B1220] dark:text-white">
                Specific roles you can quick-apply for today.
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tap any role for requirements or apply straight on WhatsApp.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {JOB_OPENINGS.map((job) => (
              <div
                key={job.id}
                className="bg-[#F6F7F9] dark:bg-[#0D1526] rounded-xl border border-slate-200/90 dark:border-slate-800 p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#1D4ED8] dark:text-[#60A5FA] mb-1.5">
                    <span>{job.departmentLabel}</span>
                    <span className="text-slate-500 dark:text-slate-400">
                      Lead: {job.leadName.split(' ')[0]}
                    </span>
                  </div>
                  <h3 className="font-display text-sm sm:text-[15px] font-bold text-[#0B1220] dark:text-white leading-snug">
                    {job.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                    {job.summary}
                  </p>
                  <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                    {job.type} · {job.location}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 flex items-center gap-2">
                  <a
                    href={buildDirectWhatsAppUrl(
                      job.whatsappTarget,
                      `Hi ${job.leadName.split(' ')[0]}! I want to Quick Apply for "${job.title}" at A&I Consultancy.`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-h-[38px] px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    Quick Apply
                  </a>
                  <button
                    type="button"
                    onClick={() => onSelectJob(job)}
                    className="min-h-[38px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-[#0B1220] dark:text-slate-100 hover:border-[#1D4ED8] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    Details
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

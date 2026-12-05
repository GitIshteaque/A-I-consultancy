import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  AlertCircle,
  Check,
  ChevronDown,
  Clock,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Send,
} from 'lucide-react';
import {
  COMPANY_FAQS,
  COMPANY_INFO,
  COMPANY_SERVICES,
  PRICING_PACKAGES,
  buildWhatsAppUrl,
  type CurrencyCode,
} from '../data/consultancyData';

interface ContactPageProps {
  currency: CurrencyCode;
  activeCoupon: string | null;
  preselectedService: string;
  preselectedBudget: string;
  onOpenStudioGuide: () => void;
  onOpenQuoteDispatch: (payload: {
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
  }) => void;
}

const MEETING_MODES = [
  'WhatsApp Chat / Voice Call',
  'Online Video Call (Zoom / Meet)',
  'Personal Visit at Your Location (Kolkata)',
] as const;

const TIME_SLOTS = [
  'Morning (9 AM – 12 PM IST)',
  'Afternoon (12 PM – 4 PM IST)',
  'Evening (4 PM – 8 PM IST)',
] as const;

const BUDGET_PRESETS_USD = [
  '$20 – $50 (Student / Job Portfolio)',
  '$50 – $150 (Business Website / Design)',
  '$150 – $350 (E-Commerce / AI / App)',
  '$350+ (Enterprise / Custom Offer)',
];

const BUDGET_PRESETS_INR = [
  '₹1,700 – ₹4,250 (Student / Job Portfolio)',
  '₹4,250 – ₹12,750 (Business Website / Design)',
  '₹12,750 – ₹29,750 (E-Commerce / AI / App)',
  '₹29,750+ (Enterprise / Custom Offer)',
];

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
}

export function ContactPage({
  currency,
  activeCoupon,
  preselectedService,
  preselectedBudget,
  onOpenStudioGuide,
  onOpenQuoteDispatch,
}: ContactPageProps) {
  const budgetOptions = currency === 'USD' ? BUDGET_PRESETS_USD : BUDGET_PRESETS_INR;

  const [selectedService, setSelectedService] = useState<string>(
    preselectedService || COMPANY_SERVICES[0].title,
  );
  const [selectedBudget, setSelectedBudget] = useState<string>(
    preselectedBudget || budgetOptions[0],
  );
  const [couponCode, setCouponCode] = useState<string>(activeCoupon ?? 'FIRST100');
  const [meetingMode, setMeetingMode] = useState<string>(MEETING_MODES[0]);
  const [preferredSlot, setPreferredSlot] = useState<string>(TIME_SLOTS[0]);
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [copiedKey, setCopiedKey] = useState<'phone' | 'email' | null>(null);
  const [openFaqId, setOpenFaqId] = useState<string | null>(COMPANY_FAQS[0].id);

  useEffect(() => {
    if (preselectedService) setSelectedService(preselectedService);
  }, [preselectedService]);

  useEffect(() => {
    if (activeCoupon !== null) setCouponCode(activeCoupon);
  }, [activeCoupon]);

  useEffect(() => {
    if (preselectedBudget) {
      setSelectedBudget(preselectedBudget);
    } else {
      setSelectedBudget(currency === 'USD' ? BUDGET_PRESETS_USD[0] : BUDGET_PRESETS_INR[0]);
    }
  }, [preselectedBudget, currency]);

  const handleCopy = async (value: string, key: 'phone' | 'email') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (name.trim().length < 2) next.name = 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid work or personal email.';
    }
    const digits = phone.replace(/\D/g, '');
    if (phone.trim() && digits.length < 8) {
      next.phone = 'Enter a valid mobile number or leave blank.';
    }
    if (message.trim().length < 10) {
      next.message = 'Share a short overview of what you need (or your Kolkata address for a personal visit).';
    }
    return next;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onOpenQuoteDispatch({
      name: name.trim(),
      company: company.trim(),
      email: email.trim(),
      phone: phone.trim(),
      service: selectedService,
      budget: selectedBudget,
      coupon: couponCode.trim().toUpperCase() || 'None',
      mode: meetingMode,
      slot: preferredSlot,
      message: message.trim(),
    });
  };

  return (
    <div className="bg-[#F6F7F9] dark:bg-[#070C16] transition-colors duration-200">
      <section className="py-10 sm:py-16 bg-architectural-grid border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Direct Channels: WhatsApp + Phone + Email + Service Area Map View Point */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <p className="text-xs sm:text-sm font-medium text-[#1D4ED8] dark:text-[#60A5FA] mb-2">
                  WhatsApp First · Personal Client-Location Visits
                </p>
                <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#0B1220] dark:text-white [text-wrap:balance]">
                  Chat on WhatsApp or book a personal visit at your location.
                </h1>
                <p className="mt-3 text-[15px] sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  {COMPANY_INFO.visitPolicy}
                </p>
              </div>

              {/* Instant WhatsApp Hero Action Card */}
              <a
                href={buildWhatsAppUrl(
                  `Hi A&I Consultancy! I'm interested in "${selectedService}" (Coupon: ${
                    couponCode || 'FIRST100'
                  }). Let's discuss!`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-4 p-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white transition-colors shadow-sm"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                    <MessageCircle className="w-6 h-6" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-mono text-emerald-100">Fastest Response · Tap to Chat</p>
                    <p className="font-display text-lg font-bold truncate">
                      WhatsApp {COMPANY_INFO.phoneDisplay}
                    </p>
                  </div>
                </div>
                <ExternalLink className="w-5 h-5 shrink-0" aria-hidden="true" />
              </a>

              {/* Direct Phone & Email */}
              <div className="bg-white dark:bg-[#0D1526] rounded-2xl border border-slate-200/90 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
                <div className="p-4 sm:p-5 flex items-center justify-between gap-3">
                  <a
                    href={COMPANY_INFO.phoneHref}
                    className="flex items-center gap-3.5 min-w-0 flex-1 group"
                  >
                    <span className="w-11 h-11 rounded-xl bg-[#F6F7F9] dark:bg-slate-800 group-hover:bg-[#1D4ED8] text-[#0B1220] dark:text-white group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                      <Phone className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500 dark:text-slate-400">Direct Call</p>
                      <p className="font-mono text-sm sm:text-[15px] font-medium text-[#0B1220] dark:text-white truncate tabular-nums">
                        {COMPANY_INFO.phoneDisplay}
                      </p>
                    </div>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy(COMPANY_INFO.phoneDisplay, 'phone')}
                    className="min-h-[44px] min-w-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                  >
                    {copiedKey === 'phone' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span className="hidden sm:inline">Copy</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="p-4 sm:p-5 flex items-center justify-between gap-3">
                  <a
                    href={`mailto:${COMPANY_INFO.email}`}
                    className="flex items-center gap-3.5 min-w-0 flex-1 group"
                  >
                    <span className="w-11 h-11 rounded-xl bg-[#F6F7F9] dark:bg-slate-800 group-hover:bg-[#1D4ED8] text-[#0B1220] dark:text-white group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                      <Mail className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500 dark:text-slate-400">Business Inquiries</p>
                      <p className="text-sm sm:text-[15px] font-medium text-[#0B1220] dark:text-white truncate">
                        {COMPANY_INFO.email}
                      </p>
                    </div>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy(COMPANY_INFO.email, 'email')}
                    className="min-h-[44px] min-w-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                  >
                    {copiedKey === 'email' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span className="hidden sm:inline">Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Google Maps Service Area View Point Card (No walk-in office; personal visit at client location) */}
              <div className="bg-white dark:bg-[#0D1526] rounded-2xl border border-slate-200/90 dark:border-slate-800 overflow-hidden">
                {/* Clean Architectural Vector Service-Area Map Preview */}
                <div className="relative h-44 bg-[#EAF0F8] dark:bg-[#081022] border-b border-slate-200/80 dark:border-slate-800 overflow-hidden">
                  <svg
                    viewBox="0 0 420 180"
                    className="w-full h-full"
                    role="img"
                    aria-label="Kolkata client-location service area view point graphic"
                  >
                    <defs>
                      <pattern id="mapGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                        <path
                          d="M 24 0 L 0 0 0 24"
                          fill="none"
                          stroke="currentColor"
                          strokeOpacity="0.12"
                          strokeWidth="1"
                        />
                      </pattern>
                    </defs>
                    <rect width="420" height="180" fill="url(#mapGrid)" className="text-blue-600 dark:text-blue-400" />
                    {/* Service radius rings */}
                    <circle cx="210" cy="88" r="68" fill="#1D4ED8" fillOpacity="0.08" stroke="#1D4ED8" strokeOpacity="0.3" strokeDasharray="4 4" />
                    <circle cx="210" cy="88" r="36" fill="#1D4ED8" fillOpacity="0.12" stroke="#1D4ED8" strokeOpacity="0.45" />
                    {/* Stylized arterial lines */}
                    <path d="M 30 140 Q 140 105 210 88 T 395 45" fill="none" stroke="#1D4ED8" strokeOpacity="0.32" strokeWidth="2" />
                    <path d="M 85 20 Q 170 72 210 88 T 330 165" fill="none" stroke="#64748B" strokeOpacity="0.3" strokeWidth="1.5" />
                    {/* Central Pin Marker */}
                    <g transform="translate(210, 88)">
                      <circle r="11" fill="#1D4ED8" />
                      <circle r="4.5" fill="#FFFFFF" />
                    </g>
                  </svg>
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-lg bg-[#0B1220]/90 text-white text-[11px] font-mono">
                      Service Zone · Kolkata Client Visits
                    </span>
                    <button
                      type="button"
                      onClick={onOpenStudioGuide}
                      className="px-2.5 py-1 rounded-lg bg-white/95 dark:bg-[#0D1526]/95 text-[#0B1220] dark:text-white text-[11px] font-semibold border border-slate-200 dark:border-slate-700 cursor-pointer"
                    >
                      Visit Policy
                    </button>
                  </div>
                </div>

                <div className="p-4 sm:p-5 space-y-3">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-mono text-[#1D4ED8] dark:text-[#60A5FA]">
                        No Walk-In Office · We Visit Your Location
                      </p>
                      <p className="text-sm font-semibold text-[#0B1220] dark:text-white mt-0.5">
                        Personal on-site visits across Kolkata &amp; surrounding areas
                      </p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        {COMPANY_INFO.availabilityHours}
                      </p>
                    </div>
                  </div>

                  <a
                    href={COMPANY_INFO.googleMapsShareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full min-h-[44px] px-4 rounded-xl bg-[#0B1220] dark:bg-white text-white dark:text-[#0B1220] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
                  >
                    <Navigation className="w-4 h-4" aria-hidden="true" />
                    Open Google Maps View Point
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>

            {/* Project Quote & Custom Bid Form */}
            <div className="lg:col-span-7 bg-white dark:bg-[#0D1526] rounded-2xl border border-slate-200/90 dark:border-slate-800 p-5 sm:p-8">
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="pb-4 border-b border-slate-100 dark:border-slate-800">
                  <h2 className="font-display text-xl font-bold text-[#0B1220] dark:text-white">
                    Request a Quote or Personal Visit
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                    Fill in the essentials below to send a ready-made brief on WhatsApp or Email.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="quote-service"
                      className="block text-sm font-semibold text-[#0B1220] dark:text-slate-100 mb-1.5"
                    >
                      Service Needed
                    </label>
                    <select
                      id="quote-service"
                      value={selectedService}
                      onChange={(e) => setSelectedService(e.target.value)}
                      className="w-full min-h-[48px] px-3.5 rounded-xl bg-[#F6F7F9] dark:bg-[#070C16] border border-slate-200 dark:border-slate-700 text-sm text-[#0B1220] dark:text-white focus:outline-none focus:border-[#1D4ED8]"
                    >
                      {COMPANY_SERVICES.map((s) => (
                        <option key={s.id} value={s.title}>
                          {s.index}. {s.title}
                        </option>
                      ))}
                      {PRICING_PACKAGES.map((pkg) => (
                        <option key={pkg.id} value={pkg.name}>
                          Package: {pkg.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="quote-budget"
                      className="block text-sm font-semibold text-[#0B1220] dark:text-slate-100 mb-1.5"
                    >
                      Target Budget / Offer ({currency})
                    </label>
                    <select
                      id="quote-budget"
                      value={selectedBudget}
                      onChange={(e) => setSelectedBudget(e.target.value)}
                      className="w-full min-h-[48px] px-3.5 rounded-xl bg-[#F6F7F9] dark:bg-[#070C16] border border-slate-200 dark:border-slate-700 text-sm font-mono text-[#0B1220] dark:text-white focus:outline-none focus:border-[#1D4ED8]"
                    >
                      {!budgetOptions.includes(selectedBudget) && (
                        <option value={selectedBudget}>{selectedBudget}</option>
                      )}
                      {budgetOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Coupon Input inside Quote Form */}
                <div>
                  <label
                    htmlFor="quote-coupon"
                    className="block text-sm font-semibold text-[#0B1220] dark:text-slate-100 mb-1.5"
                  >
                    Coupon Code <span className="font-normal text-slate-400">(use FIRST100 for 60% OFF)</span>
                  </label>
                  <input
                    id="quote-coupon"
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="FIRST100"
                    className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F7F9] dark:bg-[#070C16] border border-slate-200 dark:border-slate-700 font-mono text-sm font-semibold text-[#0B1220] dark:text-white uppercase focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>

                {/* Consultation Mode (No Office Visit -> Personal Visit at Client Location) & Time Slot */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <span className="block text-sm font-semibold text-[#0B1220] dark:text-slate-100 mb-1.5">
                      Consultation Format
                    </span>
                    <div className="grid grid-cols-1 gap-2">
                      {MEETING_MODES.map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setMeetingMode(mode)}
                          className={`min-h-[42px] px-3 rounded-xl border text-xs sm:text-sm font-medium text-left transition-colors cursor-pointer ${
                            meetingMode === mode
                              ? 'bg-[#0B1220] dark:bg-white text-white dark:text-[#0B1220] border-[#0B1220] dark:border-white'
                              : 'bg-[#F6F7F9] dark:bg-[#070C16] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {mode}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block text-sm font-semibold text-[#0B1220] dark:text-slate-100 mb-1.5">
                      Preferred Time Window
                    </span>
                    <div className="grid grid-cols-1 gap-2">
                      {TIME_SLOTS.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setPreferredSlot(slot)}
                          className={`min-h-[42px] px-3 rounded-xl border text-xs sm:text-sm font-medium text-left transition-colors cursor-pointer ${
                            preferredSlot === slot
                              ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                              : 'bg-[#F6F7F9] dark:bg-[#070C16] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Contact Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="quote-name"
                      className="block text-sm font-semibold text-[#0B1220] dark:text-slate-100 mb-1.5"
                    >
                      Your Name
                    </label>
                    <input
                      id="quote-name"
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
                      }}
                      placeholder="Full name"
                      aria-invalid={Boolean(errors.name)}
                      className={`w-full min-h-[48px] px-3.5 rounded-xl bg-[#F6F7F9] dark:bg-[#070C16] border text-sm text-[#0B1220] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                        errors.name
                          ? 'border-red-500 focus:ring-red-500/20'
                          : 'border-slate-200 dark:border-slate-700 focus:border-[#1D4ED8] focus:ring-[#1D4ED8]/15'
                      }`}
                    />
                    {errors.name && (
                      <p className="mt-1.5 text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="quote-company"
                      className="block text-sm font-semibold text-[#0B1220] dark:text-slate-100 mb-1.5"
                    >
                      Company / College <span className="font-normal text-slate-400">(optional)</span>
                    </label>
                    <input
                      id="quote-company"
                      type="text"
                      autoComplete="organization"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Business or college name"
                      className="w-full min-h-[48px] px-3.5 rounded-xl bg-[#F6F7F9] dark:bg-[#070C16] border border-slate-200 dark:border-slate-700 text-sm text-[#0B1220] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#1D4ED8]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="quote-email"
                      className="block text-sm font-semibold text-[#0B1220] dark:text-slate-100 mb-1.5"
                    >
                      Email Address
                    </label>
                    <input
                      id="quote-email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                      }}
                      placeholder="name@example.com"
                      aria-invalid={Boolean(errors.email)}
                      className={`w-full min-h-[48px] px-3.5 rounded-xl bg-[#F6F7F9] dark:bg-[#070C16] border text-sm text-[#0B1220] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                        errors.email
                          ? 'border-red-500 focus:ring-red-500/20'
                          : 'border-slate-200 dark:border-slate-700 focus:border-[#1D4ED8] focus:ring-[#1D4ED8]/15'
                      }`}
                    />
                    {errors.email && (
                      <p className="mt-1.5 text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="quote-phone"
                      className="block text-sm font-semibold text-[#0B1220] dark:text-slate-100 mb-1.5"
                    >
                      WhatsApp / Mobile <span className="font-normal text-slate-400">(optional)</span>
                    </label>
                    <input
                      id="quote-phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (errors.phone) setErrors((p) => ({ ...p, phone: undefined }));
                      }}
                      placeholder="+91 98XXX XXXXX"
                      aria-invalid={Boolean(errors.phone)}
                      className={`w-full min-h-[48px] px-3.5 rounded-xl bg-[#F6F7F9] dark:bg-[#070C16] border text-sm text-[#0B1220] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                        errors.phone
                          ? 'border-red-500 focus:ring-red-500/20'
                          : 'border-slate-200 dark:border-slate-700 focus:border-[#1D4ED8] focus:ring-[#1D4ED8]/15'
                      }`}
                    />
                    {errors.phone && (
                      <p className="mt-1.5 text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        {errors.phone}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="quote-message"
                    className="block text-sm font-semibold text-[#0B1220] dark:text-slate-100 mb-1.5"
                  >
                    Project Requirements or Client-Visit Location
                  </label>
                  <textarea
                    id="quote-message"
                    rows={4}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (errors.message) setErrors((p) => ({ ...p, message: undefined }));
                    }}
                    placeholder="Example: Need a $20 Student Portfolio using FIRST100, or book a personal visit at our Salt Lake shop for a business website..."
                    aria-invalid={Boolean(errors.message)}
                    className={`w-full p-3.5 rounded-xl bg-[#F6F7F9] dark:bg-[#070C16] border text-sm text-[#0B1220] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 resize-y min-h-[112px] ${
                      errors.message
                        ? 'border-red-500 focus:ring-red-500/20'
                        : 'border-slate-200 dark:border-slate-700 focus:border-[#1D4ED8] focus:ring-[#1D4ED8]/15'
                    }`}
                  />
                  {errors.message && (
                    <p className="mt-1.5 text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      {errors.message}
                    </p>
                  )}
                </div>

                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.985 }}
                  className="w-full min-h-[50px] px-6 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm sm:text-[15px] font-semibold inline-flex items-center justify-center gap-2 cta-sheen transition-colors cursor-pointer"
                >
                  Prepare WhatsApp &amp; Email Brief
                  <Send className="w-4 h-4" aria-hidden="true" />
                </motion.button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Company FAQs */}
      <section className="py-14 sm:py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <p className="text-xs sm:text-sm font-medium text-[#1D4ED8] dark:text-[#60A5FA] mb-2">
              Pricing &amp; Visit FAQ
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1220] dark:text-white">
              Common questions about coupons, pricing, offers &amp; visits.
            </h2>
          </div>

          <div className="space-y-3">
            {COMPANY_FAQS.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  className="bg-white dark:bg-[#0D1526] border border-slate-200/90 dark:border-slate-800 rounded-2xl overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="w-full min-h-[56px] px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span className="font-display text-sm sm:text-base font-bold text-[#0B1220] dark:text-white">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.18 }}
                        className="px-5 pb-5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-3.5"
                      >
                        {faq.answer}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

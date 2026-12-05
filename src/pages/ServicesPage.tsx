import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  Gavel,
  Layers,
  MessageCircle,
  Package,
  SlidersHorizontal,
  Tag,
  X,
} from 'lucide-react';
import {
  COMPANY_SERVICES,
  COUPONS,
  PRICING_PACKAGES,
  PROCESS_STEPS,
  buildWhatsAppUrl,
  convertFromUSD,
  evaluateClientBid,
  findCoupon,
  formatDirectAmount,
  formatMoney,
  getDiscountedUSD,
  type CompanyService,
  type CurrencyCode,
  type ServiceCategory,
} from '../data/consultancyData';

interface ServicesPageProps {
  currency: CurrencyCode;
  activeCoupon: string | null;
  onChangeCurrency: (currency: CurrencyCode) => void;
  onApplyCoupon: (code: string | null) => void;
  onSelectService: (service: CompanyService) => void;
  onComparePricing: () => void;
  onRequestQuote: (serviceTitle: string, budgetHint?: string) => void;
}

type ServicesViewTab = 'packages' | 'catalog' | 'bid';

const FILTER_TABS: { id: ServiceCategory; label: string }[] = [
  { id: 'all', label: 'All (11)' },
  { id: 'portfolio', label: '$20 Student' },
  { id: 'development', label: 'Web & Apps' },
  { id: 'ai-data', label: 'AI & Data' },
  { id: 'cloud-security', label: 'Cloud & Security' },
  { id: 'growth-strategy', label: 'Design & Growth' },
];

export function ServicesPage({
  currency,
  activeCoupon,
  onChangeCurrency,
  onApplyCoupon,
  onSelectService,
  onComparePricing,
  onRequestQuote,
}: ServicesPageProps) {
  const [activeView, setActiveView] = useState<ServicesViewTab>('packages');
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>('all');

  // Compact collapsible coupon editor
  const [showCouponEditor, setShowCouponEditor] = useState(false);
  const [couponInput, setCouponInput] = useState(activeCoupon ?? 'FIRST100');
  const [couponError, setCouponError] = useState<string | null>(null);

  // Make-an-Offer / Bid Your Own Price State
  const [bidServiceId, setBidServiceId] = useState<string>(COMPANY_SERVICES[1].id);
  const [bidAmountInput, setBidAmountInput] = useState<string>('65');
  const [bidNote, setBidNote] = useState<string>('');

  const appliedCouponObj = findCoupon(activeCoupon);

  const handleApplyCouponSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const match = findCoupon(couponInput);
    if (!match) {
      setCouponError('Invalid code. Try FIRST100 (60% OFF), LAUNCH40, or STUDENT25.');
      return;
    }
    onApplyCoupon(match.code);
    setCouponError(null);
    setShowCouponEditor(false);
  };

  const handleQuickCoupon = (code: string) => {
    setCouponInput(code);
    onApplyCoupon(code);
    setCouponError(null);
    setShowCouponEditor(false);
  };

  const filteredServices =
    activeCategory === 'all'
      ? COMPANY_SERVICES
      : COMPANY_SERVICES.filter((s) => s.category === activeCategory);

  const bidService =
    COMPANY_SERVICES.find((s) => s.id === bidServiceId) || COMPANY_SERVICES[0];
  const bidTargetUSD = getDiscountedUSD(bidService.standardPriceUSD, activeCoupon);
  const parsedBid = Number(bidAmountInput);
  const hasValidBid = Number.isFinite(parsedBid) && parsedBid > 0;
  const bidEval = hasValidBid
    ? evaluateClientBid(parsedBid, currency, bidService, activeCoupon)
    : null;

  const handleOpenBidForService = (serviceId: string) => {
    setBidServiceId(serviceId);
    const svc = COMPANY_SERVICES.find((s) => s.id === serviceId) || COMPANY_SERVICES[0];
    const discounted = getDiscountedUSD(svc.standardPriceUSD, activeCoupon);
    const suggested = convertFromUSD(Math.max(15, Math.round(discounted * 0.9)), currency);
    setBidAmountInput(String(suggested));
    setActiveView('bid');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSwitchBidService = (id: string) => {
    setBidServiceId(id);
    const svc = COMPANY_SERVICES.find((s) => s.id === id) || COMPANY_SERVICES[0];
    const discounted = getDiscountedUSD(svc.standardPriceUSD, activeCoupon);
    const suggested = convertFromUSD(Math.max(15, Math.round(discounted * 0.9)), currency);
    setBidAmountInput(String(suggested));
  };

  return (
    <div className="bg-[#F6F7F9] dark:bg-[#070C16] transition-colors duration-200">
      {/* Compact Header + Single-Line Coupon Strip + Focused 3-Tab Workspace */}
      <section className="py-7 sm:py-10 bg-architectural-grid border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header Row */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
            <div className="max-w-2xl">
              <p className="text-xs font-mono font-semibold text-[#1D4ED8] dark:text-[#60A5FA] mb-1">
                Direct Pricing · USD Default with INR Toggle
              </p>
              <h1 className="font-display text-2xl sm:text-3xl lg:text-[2.15rem] font-bold tracking-tight text-[#0B1220] dark:text-white leading-tight [text-wrap:balance]">
                Simple, honest pricing — starting at $20.
              </h1>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Pick a package, browse individual services, or make your own offer. No hidden fees.
              </p>
            </div>

            {/* Currency Toggle + Compare */}
            <div className="flex items-center gap-2 shrink-0">
              <div
                role="group"
                aria-label="Currency selector"
                className="inline-flex p-1 rounded-xl bg-white dark:bg-[#0D1526] border border-slate-200 dark:border-slate-700"
              >
                {(['USD', 'INR'] as CurrencyCode[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onChangeCurrency(code)}
                    className={`min-h-[36px] px-3 rounded-lg text-xs font-mono font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      currency === code
                        ? 'bg-[#0B1220] dark:bg-white text-white dark:text-[#0B1220]'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {code === 'USD' ? '$ USD' : '₹ INR'}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={onComparePricing}
                className="min-h-[42px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1526] text-[#0B1220] dark:text-slate-100 hover:border-[#1D4ED8] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" aria-hidden="true" />
                Compare
              </button>
            </div>
          </div>

          {/* Minimal Single-Line Coupon Bar (Expands only if user wants to change code) */}
          <div className="mb-4 rounded-xl bg-white dark:bg-[#0D1526] border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 sm:px-4">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <Tag className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                {appliedCouponObj ? (
                  <p className="text-xs sm:text-[13px] text-[#0B1220] dark:text-slate-100">
                    Coupon{' '}
                    <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                      {appliedCouponObj.code}
                    </span>{' '}
                    applied — <span className="font-semibold">{appliedCouponObj.discountPercent}% OFF</span> shown below.
                  </p>
                ) : (
                  <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300">
                    Use code <span className="font-mono font-bold text-[#1D4ED8] dark:text-[#60A5FA]">FIRST100</span> for 60% OFF.
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!appliedCouponObj && (
                  <button
                    type="button"
                    onClick={() => handleQuickCoupon('FIRST100')}
                    className="min-h-[36px] px-3.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Apply FIRST100
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowCouponEditor((v) => !v)}
                  className="min-h-[36px] px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:border-[#1D4ED8] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {showCouponEditor ? 'Done' : 'Change Code'}
                </button>
                {appliedCouponObj && (
                  <button
                    type="button"
                    onClick={() => onApplyCoupon(null)}
                    aria-label="Remove coupon"
                    className="min-h-[36px] min-w-[36px] rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white inline-flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            <AnimatePresence initial={false}>
              {showCouponEditor && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.18 }}
                  className="overflow-hidden"
                >
                  <div className="pt-3.5 mt-3.5 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <form onSubmit={handleApplyCouponSubmit} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        placeholder="Enter coupon code"
                        aria-label="Coupon code"
                        className="min-h-[42px] w-44 px-3 rounded-xl bg-[#F6F7F9] dark:bg-[#070C16] border border-slate-200 dark:border-slate-700 font-mono text-sm font-semibold text-[#0B1220] dark:text-white uppercase focus:outline-none focus:border-[#1D4ED8]"
                      />
                      <button
                        type="submit"
                        className="min-h-[42px] px-4 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Apply
                      </button>
                    </form>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {COUPONS.map((c) => (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => handleQuickCoupon(c.code)}
                          className={`min-h-[34px] px-2.5 rounded-lg text-xs font-mono font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                            activeCoupon === c.code
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-[#F6F7F9] dark:bg-[#070C16] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-[#1D4ED8]'
                          }`}
                        >
                          {c.code} (-{c.discountPercent}%)
                        </button>
                      ))}
                    </div>
                  </div>
                  {couponError && (
                    <p className="mt-2 text-xs text-red-600 dark:text-red-400">{couponError}</p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Primary 3-Tab Workspace Switcher (Eliminates vertical clutter) */}
          <div
            role="tablist"
            aria-label="Services views"
            className="grid grid-cols-3 gap-1 p-1 bg-white dark:bg-[#0D1526] border border-slate-200 dark:border-slate-800 rounded-xl mb-5 max-w-xl"
          >
            {[
              { id: 'packages' as ServicesViewTab, label: 'Packages', icon: Package },
              { id: 'catalog' as ServicesViewTab, label: 'All Services', icon: Layers },
              { id: 'bid' as ServicesViewTab, label: 'Make an Offer', icon: Gavel },
            ].map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeView === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  onClick={() => setActiveView(tab.id)}
                  className={`relative min-h-[40px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'text-white dark:text-[#0B1220]'
                      : 'text-slate-600 dark:text-slate-400 hover:text-[#0B1220] dark:hover:text-white'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="servicesWorkspaceTab"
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

          {/* TAB 1: 4 CLEAN PACKAGES (Default View) */}
          {activeView === 'packages' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5">
                {PRICING_PACKAGES.map((pkg) => {
                  const finalUSD = getDiscountedUSD(pkg.standardPriceUSD, activeCoupon);
                  const savedVsMarket = Math.round(
                    ((pkg.marketAnchorUSD - finalUSD) / pkg.marketAnchorUSD) * 100,
                  );
                  const waLink = buildWhatsAppUrl(
                    `Hi A&I Consultancy! I want to book the "${pkg.name}" package (${formatMoney(
                      finalUSD,
                      currency,
                    )}${appliedCouponObj ? ` with code ${appliedCouponObj.code}` : ''}).`,
                  );

                  return (
                    <div
                      key={pkg.id}
                      className={`rounded-xl p-4 flex flex-col justify-between border ${
                        pkg.recommended
                          ? 'bg-[#0B1220] dark:bg-[#111B33] text-white border-[#1D4ED8]'
                          : 'bg-white dark:bg-[#0D1526] text-[#0B1220] dark:text-white border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                          <span
                            className={
                              pkg.recommended
                                ? 'text-[#93C5FD]'
                                : pkg.studentSpecial
                                ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                                : 'text-slate-500 dark:text-slate-400'
                            }
                          >
                            {pkg.recommended
                              ? 'Most Popular'
                              : pkg.studentSpecial
                              ? 'Student Special'
                              : pkg.timeline}
                          </span>
                          <span className={pkg.recommended ? 'text-emerald-400' : 'text-emerald-700 dark:text-emerald-400'}>
                            Save {savedVsMarket}%
                          </span>
                        </div>

                        <h2 className="mt-2 font-display text-lg font-bold tracking-tight">
                          {pkg.name}
                        </h2>
                        <p
                          className={`mt-1 text-xs leading-relaxed ${
                            pkg.recommended ? 'text-slate-300' : 'text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {pkg.tagline}
                        </p>

                        {/* Clean Price Block */}
                        <div className="mt-4 pb-4 border-b border-current/10">
                          <p className="text-[11px] font-mono line-through opacity-55 tabular-nums">
                            Market {formatMoney(pkg.marketAnchorUSD, currency)}
                          </p>
                          <div className="flex items-baseline gap-2 mt-0.5">
                            <p className="font-display text-2xl font-bold tabular-nums">
                              {formatMoney(finalUSD, currency)}
                            </p>
                            <span className="text-[11px] opacity-70">{pkg.timeline}</span>
                          </div>
                        </div>

                        {/* Top 4 Deliverables */}
                        <ul className="mt-4 space-y-2 text-xs">
                          {pkg.included.slice(0, 4).map((item) => (
                            <li key={item} className="flex items-start gap-2">
                              <Check
                                className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                                  pkg.recommended ? 'text-[#60A5FA]' : 'text-[#1D4ED8] dark:text-[#60A5FA]'
                                }`}
                                aria-hidden="true"
                              />
                              <span className={pkg.recommended ? 'text-slate-200' : 'text-slate-700 dark:text-slate-300'}>
                                {item}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-5 space-y-2">
                        <a
                          href={waLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full min-h-[42px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          Book on WhatsApp
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            onRequestQuote(
                              pkg.name,
                              `${pkg.name} — ${formatMoney(finalUSD, currency)}${
                                appliedCouponObj ? ` (Code: ${appliedCouponObj.code})` : ''
                              }`,
                            )
                          }
                          className={`w-full min-h-[34px] text-[11px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer transition-opacity hover:opacity-80 ${
                            pkg.recommended
                              ? 'text-slate-300'
                              : 'text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          Customize via Quote Form
                          <ArrowRight className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Clean Subtle Prompt to Explore Catalog or Make an Offer */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2 text-sm text-slate-600 dark:text-slate-400">
                <p>Need a single specific service or want to suggest your own budget?</p>
                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setActiveView('catalog')}
                    className="font-semibold text-[#1D4ED8] dark:text-[#60A5FA] hover:underline cursor-pointer"
                  >
                    Browse all 11 services →
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveView('bid')}
                    className="font-semibold text-[#0B1220] dark:text-white hover:underline cursor-pointer"
                  >
                    Make an offer →
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ALL 11 SERVICES (Clean, Scannable Cards -> Tap to Open Details Sheet) */}
          {activeView === 'catalog' && (
            <div className="space-y-6">
              {/* Simple Category Filter */}
              <div
                role="tablist"
                aria-label="Filter services by category"
                className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
              >
                {FILTER_TABS.map((tab) => {
                  const isSelected = activeCategory === tab.id;
                  return (
                    <button
                      key={tab.id}
                      role="tab"
                      type="button"
                      aria-selected={isSelected}
                      onClick={() => setActiveCategory(tab.id)}
                      className={`min-h-[40px] px-3.5 rounded-xl text-xs sm:text-sm font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isSelected
                          ? 'bg-[#0B1220] dark:bg-white text-white dark:text-[#0B1220] border-[#0B1220] dark:border-white'
                          : 'bg-white dark:bg-[#0D1526] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-[#1D4ED8]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Compact 3-Column Service Grid (Tap Card for Full Specs & Booking) */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {filteredServices.map((service) => {
                  const finalUSD = getDiscountedUSD(service.standardPriceUSD, activeCoupon);
                  return (
                    <div
                      key={service.id}
                      className="group bg-white dark:bg-[#0D1526] rounded-xl border border-slate-200/90 dark:border-slate-800 hover:border-[#1D4ED8]/50 dark:hover:border-[#60A5FA]/50 p-4 flex flex-col justify-between transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectService(service)}
                        className="text-left w-full cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-[11px] font-mono text-[#1D4ED8] dark:text-[#60A5FA]">
                            {service.index} · {service.categoryLabel}
                          </span>
                          <span className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 group-hover:bg-[#1D4ED8] text-slate-600 dark:text-slate-300 group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </span>
                        </div>

                        <h2 className="font-display text-base font-bold text-[#0B1220] dark:text-white tracking-tight group-hover:text-[#1D4ED8] dark:group-hover:text-[#60A5FA] transition-colors">
                          {service.title}
                        </h2>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                          {service.summary}
                        </p>
                      </button>

                      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-end justify-between gap-2">
                        <div>
                          <p className="text-[10px] font-mono line-through text-slate-400 tabular-nums">
                            {formatMoney(service.marketAnchorUSD, currency)}
                          </p>
                          <p className="font-display text-xl font-bold text-[#0B1220] dark:text-white tabular-nums leading-tight">
                            {formatMoney(finalUSD, currency)}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenBidForService(service.id)}
                            className="min-h-[36px] px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-[#1D4ED8] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap"
                          >
                            Offer
                          </button>
                          <button
                            type="button"
                            onClick={() => onSelectService(service)}
                            className="min-h-[36px] px-3 rounded-lg bg-[#0B1220] dark:bg-white text-white dark:text-[#0B1220] text-xs font-semibold hover:opacity-90 cursor-pointer whitespace-nowrap"
                          >
                            Details
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: MAKE AN OFFER / BID YOUR OWN PRICE */}
          {activeView === 'bid' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-5 bg-white dark:bg-[#0D1526] border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 space-y-3.5">
                <div>
                  <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#0B1220] dark:text-white">
                    Name your budget
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                    Pick a service and enter what you can afford for an instant feasibility check.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="bid-service"
                    className="block text-xs font-mono text-slate-500 dark:text-slate-400 mb-1.5"
                  >
                    1. Choose Service
                  </label>
                  <select
                    id="bid-service"
                    value={bidServiceId}
                    onChange={(e) => handleSwitchBidService(e.target.value)}
                    className="w-full min-h-[48px] px-3.5 rounded-xl bg-[#F6F7F9] dark:bg-[#070C16] border border-slate-200 dark:border-slate-700 text-sm font-medium text-[#0B1220] dark:text-white focus:outline-none focus:border-[#1D4ED8]"
                  >
                    {COMPANY_SERVICES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title} ({formatMoney(getDiscountedUSD(s.standardPriceUSD, activeCoupon), currency)})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="bid-amount"
                    className="block text-xs font-mono text-slate-500 dark:text-slate-400 mb-1.5"
                  >
                    2. Your Offer ({currency})
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm font-bold text-slate-500">
                      {currency === 'USD' ? '$' : '₹'}
                    </span>
                    <input
                      id="bid-amount"
                      type="number"
                      min={1}
                      inputMode="numeric"
                      value={bidAmountInput}
                      onChange={(e) => setBidAmountInput(e.target.value)}
                      className="w-full min-h-[48px] pl-8 pr-4 rounded-xl bg-[#F6F7F9] dark:bg-[#070C16] border border-slate-200 dark:border-slate-700 font-mono text-base font-bold text-[#0B1220] dark:text-white tabular-nums focus:outline-none focus:border-[#1D4ED8]"
                    />
                  </div>

                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {[
                      { label: 'Direct Rate', mult: 1.0 },
                      { label: '-10%', mult: 0.9 },
                      { label: '-20%', mult: 0.8 },
                    ].map((preset) => {
                      const val = convertFromUSD(Math.max(15, Math.round(bidTargetUSD * preset.mult)), currency);
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => setBidAmountInput(String(val))}
                          className="min-h-[34px] px-2.5 rounded-lg bg-[#F6F7F9] dark:bg-[#070C16] border border-slate-200 dark:border-slate-700 hover:border-[#1D4ED8] text-xs font-mono text-slate-700 dark:text-slate-300 cursor-pointer"
                        >
                          {preset.label}: {formatDirectAmount(val, currency)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="bid-note"
                    className="block text-xs font-mono text-slate-500 dark:text-slate-400 mb-1.5"
                  >
                    3. Short Note (optional)
                  </label>
                  <input
                    id="bid-note"
                    type="text"
                    value={bidNote}
                    onChange={(e) => setBidNote(e.target.value)}
                    placeholder="e.g. Need a 3-page website by next Friday"
                    className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F7F9] dark:bg-[#070C16] border border-slate-200 dark:border-slate-700 text-sm text-[#0B1220] dark:text-white focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
              </div>

              {/* Instant Verdict Card */}
              <div className="lg:col-span-7 bg-white dark:bg-[#0D1526] border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <p className="text-xs font-mono text-[#1D4ED8] dark:text-[#60A5FA]">
                      {bidService.title}
                    </p>
                    <h3 className="mt-0.5 font-display text-2xl font-bold text-[#0B1220] dark:text-white tabular-nums">
                      {hasValidBid ? formatDirectAmount(parsedBid, currency) : '—'}
                    </h3>
                  </div>
                  <div className="text-right text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    <p className="line-through">Market {formatMoney(bidService.marketAnchorUSD, currency)}</p>
                    <p className="text-[#0B1220] dark:text-white font-semibold">
                      Direct {formatMoney(bidTargetUSD, currency)}
                    </p>
                    <p className="inline-flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3" aria-hidden="true" />
                      {bidService.timeline}
                    </p>
                  </div>
                </div>

                {bidEval ? (
                  <div
                    className={`p-4 sm:p-5 rounded-xl border ${
                      bidEval.status === 'high'
                        ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-800 text-emerald-950 dark:text-emerald-100'
                        : bidEval.status === 'negotiable'
                        ? 'bg-amber-50 dark:bg-amber-950/35 border-amber-200 dark:border-amber-800 text-amber-950 dark:text-amber-100'
                        : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-[#0B1220] dark:text-slate-100'
                    }`}
                  >
                    <p className="font-display text-base sm:text-lg font-bold">{bidEval.headline}</p>
                    <p className="mt-1.5 text-xs sm:text-sm leading-relaxed opacity-90">
                      {bidEval.detail}
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">Enter an amount on the left to check instant feasibility.</p>
                )}

                <div className="flex flex-col sm:flex-row gap-3">
                  <a
                    href={buildWhatsAppUrl(
                      `Hi A&I Consultancy! I want to make a Price Offer:\n• Service: ${
                        bidService.title
                      }\n• My Offer: ${
                        hasValidBid ? formatDirectAmount(parsedBid, currency) : 'Custom'
                      } (${currency})\n• Coupon: ${activeCoupon || 'None'}\n• Note: ${
                        bidNote || 'Please check if feasible!'
                      }`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-h-[48px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    Send Offer on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() =>
                      onRequestQuote(
                        bidService.title,
                        `Offer: ${hasValidBid ? formatDirectAmount(parsedBid, currency) : 'Custom'}${
                          bidNote ? ` (${bidNote})` : ''
                        }`,
                      )
                    }
                    className="min-h-[48px] px-5 rounded-xl border border-slate-300 dark:border-slate-700 text-[#0B1220] dark:text-white hover:border-[#1D4ED8] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    Send via Form
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Compact 4-Step How It Works Strip */}
      <section className="py-7 sm:py-9 bg-white dark:bg-[#0B1220]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-4">
            <p className="text-xs font-mono font-semibold text-[#1D4ED8] dark:text-[#60A5FA] mb-0.5">
              How It Works
            </p>
            <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#0B1220] dark:text-white">
              Four simple steps from chat to launch.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {PROCESS_STEPS.map((step) => (
              <div
                key={step.id}
                className="p-4 rounded-xl bg-[#F6F7F9] dark:bg-[#0D1526] border border-slate-200/90 dark:border-slate-800"
              >
                <div className="flex items-center justify-between text-[11px] font-mono text-[#1D4ED8] dark:text-[#60A5FA] mb-1.5">
                  <span>{step.number}</span>
                  <span className="text-slate-500 dark:text-slate-400">{step.duration}</span>
                </div>
                <h3 className="font-display text-sm font-bold text-[#0B1220] dark:text-white">
                  {step.title}
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {step.summary}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

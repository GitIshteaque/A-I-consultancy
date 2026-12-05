import { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Factory,
  FileCheck2,
  Megaphone,
  MessageCircle,
  Minus,
  Play,
  Plus,
  RefreshCw,
  Search,
  ShoppingBag,
  Sparkles,
  Users,
  Workflow,
  X,
} from 'lucide-react';
import {
  buildWhatsAppUrl,
  type CompanyProject,
  type CurrencyCode,
} from '../../data/consultancyData';

interface ProjectLiveDemoModalProps {
  project: CompanyProject | null;
  currency: CurrencyCode;
  onClose: () => void;
  onRequestQuote: (serviceTitle: string, budgetHint?: string) => void;
}

export function ProjectLiveDemoModal({
  project,
  currency,
  onClose,
  onRequestQuote,
}: ProjectLiveDemoModalProps) {
  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} interactive live demo`}
    >
      <div className="w-full max-w-6xl max-h-[92vh] bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Top Demo Browser Bar */}
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-[#F6F7F9] dark:bg-[#070C16] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="hidden sm:flex items-center gap-1.5" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-mono text-[10px] font-semibold uppercase tracking-wider">
                  Live Interactive Demo
                </span>
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                  aic-demo://{project.id}
                </span>
              </div>
              <h3 className="font-display text-sm sm:text-base font-bold text-[#0B1220] dark:text-white truncate mt-0.5">
                {project.title} — {project.client}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onClose();
                onRequestQuote(
                  project.title,
                  currency === 'INR' ? project.budgetRangeINR : project.budgetRangeUSD,
                );
              }}
              className="hidden sm:inline-flex min-h-[36px] px-3.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-semibold items-center gap-1.5 transition-colors cursor-pointer"
            >
              Build This For Me
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close live demo"
              className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1526] text-slate-600 dark:text-slate-300 hover:text-[#0B1220] dark:hover:text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Interactive Demo Canvas */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#F6F7F9] dark:bg-[#070C16]">
          {project.id === 'manufacturing-automation' && <ManufacturingDemo />}
          {project.id === 'ecommerce-platform' && <EcommerceDemo currency={currency} />}
          {project.id === 'digital-marketing-transformation' && (
            <MarketingDemo currency={currency} />
          )}
          {project.id === 'business-process-optimization' && (
            <ProcessOptimizationDemo currency={currency} />
          )}
          {project.id === 'hrms-automated-dashboard' && <HrmsDemo currency={currency} />}
        </div>

        {/* Bottom Action Strip */}
        <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1220] flex flex-wrap items-center justify-between gap-3 text-xs">
          <p className="text-slate-600 dark:text-slate-400">
            Typical delivery:{' '}
            <span className="font-semibold text-[#0B1220] dark:text-white">{project.duration}</span> ·{' '}
            <span className="font-mono font-semibold text-[#1D4ED8] dark:text-[#60A5FA]">
              {currency === 'INR' ? project.budgetRangeINR : project.budgetRangeUSD}
            </span>
          </p>
          <div className="flex items-center gap-2">
            <a
              href={buildWhatsAppUrl(
                `Hi A&I Consultancy! I tested the "${project.title}" live demo and want to discuss a similar build.`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[36px] px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold inline-flex items-center gap-1.5"
            >
              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
              Discuss on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 1. Manufacturing Progress & Automation Demo                                */
/* -------------------------------------------------------------------------- */

function ManufacturingDemo() {
  const [lines, setLines] = useState([
    { id: 'L1', name: 'Line A · Assembly', target: 400, produced: 342, oee: 91, status: 'Optimal' as 'Optimal' | 'Alert' },
    { id: 'L2', name: 'Line B · Packaging', target: 500, produced: 410, oee: 84, status: 'Optimal' as 'Optimal' | 'Alert' },
    { id: 'L3', name: 'Line C · Quality Gate', target: 350, produced: 215, oee: 68, status: 'Alert' as 'Optimal' | 'Alert' },
  ]);
  const [events, setEvents] = useState<string[]>([
    'Line C sensor flagged minor feeder jam — auto-notified floor supervisor.',
    'Line A synced 342 units to daily shift ledger automatically.',
  ]);

  const totalProduced = lines.reduce((sum, l) => sum + l.produced, 0);
  const totalTarget = lines.reduce((sum, l) => sum + l.target, 0);
  const avgOee = Math.round(lines.reduce((sum, l) => sum + l.oee, 0) / lines.length);

  const logBatch = (id: string) => {
    setLines((prev) =>
      prev.map((line) => {
        if (line.id !== id) return line;
        const nextProduced = Math.min(line.target, line.produced + 25);
        const nextOee = Math.min(98, line.oee + 2);
        return { ...line, produced: nextProduced, oee: nextOee, status: 'Optimal' };
      }),
    );
    setEvents((prev) => [`Batch +25 units logged & synced on ${id}.`, ...prev.slice(0, 4)]);
  };

  const toggleAlert = (id: string) => {
    setLines((prev) =>
      prev.map((line) =>
        line.id === id
          ? {
              ...line,
              status: line.status === 'Alert' ? 'Optimal' : 'Alert',
              oee: line.status === 'Alert' ? Math.min(94, line.oee + 10) : Math.max(60, line.oee - 12),
            }
          : line,
      ),
    );
    setEvents((prev) => [`Status toggled & supervisor alert updated for ${id}.`, ...prev.slice(0, 4)]);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard icon={Factory} label="Shift Output" value={`${totalProduced} / ${totalTarget}`} sub="Units completed today" />
        <KpiCard icon={Activity} label="Avg Line OEE" value={`${avgOee}%`} sub="Live equipment efficiency" accent />
        <KpiCard
          icon={AlertTriangle}
          label="Active Alerts"
          value={`${lines.filter((l) => l.status === 'Alert').length}`}
          sub="Auto-routed to supervisors"
        />
        <KpiCard icon={RefreshCw} label="Sync Latency" value="Live" sub="Zero paper tallying" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-3">
          {lines.map((line) => {
            const pct = Math.round((line.produced / line.target) * 100);
            return (
              <div
                key={line.id}
                className="p-4 rounded-xl bg-white dark:bg-[#0D1526] border border-slate-200 dark:border-slate-800 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-display text-sm font-bold text-[#0B1220] dark:text-white">
                      {line.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                      {line.produced} / {line.target} units ({pct}%) · OEE {line.oee}%
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                      line.status === 'Optimal'
                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                        : 'bg-amber-500/10 text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {line.status}
                  </span>
                </div>

                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      line.status === 'Optimal' ? 'bg-[#1D4ED8]' : 'bg-amber-500'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => logBatch(line.id)}
                    className="min-h-[34px] px-3 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-semibold cursor-pointer"
                  >
                    + Log 25 Units
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleAlert(line.id)}
                    className="min-h-[34px] px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#1D4ED8] cursor-pointer"
                  >
                    {line.status === 'Alert' ? 'Resolve Exception' : 'Simulate Exception'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-[#0D1526] border border-slate-200 dark:border-slate-800 space-y-3">
          <p className="font-display text-sm font-bold text-[#0B1220] dark:text-white">
            Automated Floor Event Feed
          </p>
          <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
            {events.map((ev, i) => (
              <li
                key={`${ev}-${i}`}
                className="p-2.5 rounded-lg bg-[#F6F7F9] dark:bg-[#070C16] border border-slate-200/70 dark:border-slate-800"
              >
                {ev}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. E-Commerce Platform Demo                                                */
/* -------------------------------------------------------------------------- */

const DEMO_PRODUCTS = [
  { id: 'p1', name: 'Smart Desk Hub', category: 'Electronics', priceUSD: 49, tag: 'Bestseller' },
  { id: 'p2', name: 'Minimalist Linen Shirt', category: 'Apparel', priceUSD: 28, tag: 'In Stock' },
  { id: 'p3', name: 'Wireless Thermal Printer', category: 'Electronics', priceUSD: 65, tag: 'Fast Ship' },
  { id: 'p4', name: 'Ergonomic Laptop Stand', category: 'Workspace', priceUSD: 34, tag: 'New' },
];

function EcommerceDemo({ currency }: { currency: CurrencyCode }) {
  const [cat, setCat] = useState('All');
  const [cart, setCart] = useState<Record<string, number>>({ p1: 1 });
  const [ordered, setOrdered] = useState(false);

  const formatPrice = (usd: number) =>
    currency === 'INR' ? `₹${(usd * 85).toLocaleString('en-IN')}` : `$${usd}`;

  const filtered = cat === 'All' ? DEMO_PRODUCTS : DEMO_PRODUCTS.filter((p) => p.category === cat);
  const cartItems = DEMO_PRODUCTS.filter((p) => (cart[p.id] || 0) > 0);
  const totalUSD = cartItems.reduce((sum, p) => sum + p.priceUSD * (cart[p.id] || 0), 0);

  const updateQty = (id: string, delta: number) => {
    setOrdered(false);
    setCart((prev) => {
      const next = Math.max(0, (prev[id] || 0) + delta);
      return { ...prev, [id]: next };
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="lg:col-span-2 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {['All', 'Electronics', 'Apparel', 'Workspace'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
                  cat === c
                    ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                    : 'bg-white dark:bg-[#0D1526] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <span className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
            Mobile-First 2-Step UPI Checkout
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-xl bg-white dark:bg-[#0D1526] border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono text-[#1D4ED8] dark:text-[#60A5FA]">
                    {item.category}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                    {item.tag}
                  </span>
                </div>
                <p className="mt-1 font-display text-sm font-bold text-[#0B1220] dark:text-white">
                  {item.name}
                </p>
                <p className="mt-0.5 font-mono text-sm font-semibold text-[#0B1220] dark:text-slate-200">
                  {formatPrice(item.priceUSD)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => updateQty(item.id, 1)}
                className="min-h-[36px] px-3 rounded-lg bg-[#0B1220] dark:bg-white text-white dark:text-[#0B1220] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                Add to Cart
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="p-4 rounded-xl bg-white dark:bg-[#0D1526] border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="font-display text-sm font-bold text-[#0B1220] dark:text-white">
              Live Cart &amp; UPI Checkout
            </p>
            <CreditCard className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
          </div>

          {cartItems.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Cart is empty. Add a product to test 2-step checkout.
            </p>
          ) : (
            <div className="space-y-2">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[#F6F7F9] dark:bg-[#070C16] text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[#0B1220] dark:text-white truncate">{item.name}</p>
                    <p className="font-mono text-slate-500">{formatPrice(item.priceUSD)}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateQty(item.id, -1)}
                      aria-label={`Decrease ${item.name}`}
                      className="w-6 h-6 rounded border border-slate-300 dark:border-slate-700 flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="font-mono w-4 text-center">{cart[item.id]}</span>
                    <button
                      type="button"
                      onClick={() => updateQty(item.id, 1)}
                      aria-label={`Increase ${item.name}`}
                      className="w-6 h-6 rounded border border-slate-300 dark:border-slate-700 flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
          <div className="flex items-center justify-between text-sm font-bold text-[#0B1220] dark:text-white">
            <span>Total</span>
            <span className="font-mono">{formatPrice(totalUSD)}</span>
          </div>
          <button
            type="button"
            disabled={totalUSD === 0}
            onClick={() => setOrdered(true)}
            className="w-full min-h-[40px] rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-40 text-white text-xs font-semibold cursor-pointer"
          >
            Complete Simulated UPI Order
          </button>
          {ordered && (
            <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-[11px] text-emerald-800 dark:text-emerald-300">
              Order confirmed! Automated WhatsApp invoice &amp; tracking link queued for customer.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Digital Marketing Transformation Demo                                   */
/* -------------------------------------------------------------------------- */

function MarketingDemo({ currency }: { currency: CurrencyCode }) {
  const [monthlyBudgetUSD, setMonthlyBudgetUSD] = useState(600);
  const [channel, setChannel] = useState<'all' | 'google' | 'meta' | 'seo'>('all');

  const channels = [
    { id: 'google', name: 'Google Search Ads', share: 0.4, cplUSD: 4.5, roas: '3.8x' },
    { id: 'meta', name: 'Meta Lead Funnels', share: 0.35, cplUSD: 3.2, roas: '3.4x' },
    { id: 'seo', name: 'Local SEO & WhatsApp', share: 0.25, cplUSD: 1.8, roas: '5.1x' },
  ];

  const visible = channel === 'all' ? channels : channels.filter((c) => c.id === channel);
  const projectedLeads = Math.round(
    visible.reduce((sum, c) => sum + (monthlyBudgetUSD * c.share) / c.cplUSD, 0),
  );
  const fmt = (usd: number) =>
    currency === 'INR' ? `₹${Math.round(usd * 85).toLocaleString('en-IN')}` : `$${Math.round(usd)}`;

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-xl bg-white dark:bg-[#0D1526] border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-display text-sm font-bold text-[#0B1220] dark:text-white">
            Interactive Ad Budget &amp; Attribution Simulator
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Adjust monthly spend to project qualified leads across tracked channels.
          </p>
        </div>
        <div className="flex items-center gap-3 min-w-[240px]">
          <input
            type="range"
            min={200}
            max={2500}
            step={50}
            value={monthlyBudgetUSD}
            onChange={(e) => setMonthlyBudgetUSD(Number(e.target.value))}
            aria-label="Monthly ad budget"
            className="flex-1 accent-[#1D4ED8]"
          />
          <span className="font-mono text-sm font-bold text-[#1D4ED8] dark:text-[#60A5FA] tabular-nums">
            {fmt(monthlyBudgetUSD)}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {[
          { id: 'all', label: 'All Channels' },
          { id: 'google', label: 'Google Ads' },
          { id: 'meta', label: 'Meta Ads' },
          { id: 'seo', label: 'Local SEO' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setChannel(t.id as typeof channel)}
            className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
              channel === t.id
                ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                : 'bg-white dark:bg-[#0D1526] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <KpiCard icon={Megaphone} label="Projected Leads / Mo" value={`${projectedLeads}`} sub="WhatsApp + Form tracked" accent />
        <KpiCard
          icon={BarChart3}
          label="Blended Cost / Lead"
          value={fmt(monthlyBudgetUSD / Math.max(1, projectedLeads))}
          sub="Attributed across funnel"
        />
        <KpiCard icon={Sparkles} label="Landing Conversion" value="14.2%" sub="Mobile-optimized pages" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {visible.map((c) => {
          const spend = monthlyBudgetUSD * c.share;
          const leads = Math.round(spend / c.cplUSD);
          return (
            <div
              key={c.id}
              className="p-4 rounded-xl bg-white dark:bg-[#0D1526] border border-slate-200 dark:border-slate-800 space-y-2"
            >
              <div className="flex items-center justify-between">
                <p className="font-display text-sm font-bold text-[#0B1220] dark:text-white">{c.name}</p>
                <span className="font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  {c.roas} ROAS
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Allocated: <span className="font-mono text-[#0B1220] dark:text-slate-200">{fmt(spend)}</span>
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Est. Qualified Leads: <span className="font-mono font-bold text-[#1D4ED8]">{leads}</span>
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Business Process Optimization Demo                                      */
/* -------------------------------------------------------------------------- */

function ProcessOptimizationDemo({ currency }: { currency: CurrencyCode }) {
  const [records, setRecords] = useState([
    { id: 'INV-401', vendor: 'Eastern Freight', amountUSD: 320, status: 'Pending' as 'Matched' | 'Pending' | 'Variance' },
    { id: 'INV-402', vendor: 'Metro Packaging', amountUSD: 185, status: 'Matched' as 'Matched' | 'Pending' | 'Variance' },
    { id: 'INV-403', vendor: 'QuickShip Courier', amountUSD: 240, status: 'Variance' as 'Matched' | 'Pending' | 'Variance' },
    { id: 'INV-404', vendor: 'Bengal Warehousing', amountUSD: 410, status: 'Pending' as 'Matched' | 'Pending' | 'Variance' },
  ]);

  const runAutoReconcile = () => {
    setRecords((prev) =>
      prev.map((r) => (r.status === 'Pending' ? { ...r, status: 'Matched' } : r)),
    );
  };

  const resolveVariance = (id: string) => {
    setRecords((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'Matched' } : r)));
  };

  const matchedCount = records.filter((r) => r.status === 'Matched').length;
  const fmt = (usd: number) =>
    currency === 'INR' ? `₹${(usd * 85).toLocaleString('en-IN')}` : `$${usd}`;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard icon={Workflow} label="Auto-Matched" value={`${matchedCount} / ${records.length}`} sub="Dispatch & billing sync" accent />
        <KpiCard icon={Clock} label="Admin Time Saved" value={`${matchedCount * 2.5} hrs`} sub="Per weekly cycle" />
        <KpiCard
          icon={AlertTriangle}
          label="Cost Variances"
          value={`${records.filter((r) => r.status === 'Variance').length}`}
          sub="Flagged automatically"
        />
        <KpiCard icon={FileCheck2} label="SOP Compliance" value="100%" sub="Audit-ready ledger" />
      </div>

      <div className="p-4 rounded-xl bg-white dark:bg-[#0D1526] border border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-display text-sm font-bold text-[#0B1220] dark:text-white">
            Dispatch &amp; Vendor Invoice Reconciliation Queue
          </p>
          <button
            type="button"
            onClick={runAutoReconcile}
            className="min-h-[36px] px-3.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
            Run Automated Reconciliation
          </button>
        </div>

        <div className="space-y-2">
          {records.map((rec) => (
            <div
              key={rec.id}
              className="p-3 rounded-xl bg-[#F6F7F9] dark:bg-[#070C16] border border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs"
            >
              <div>
                <p className="font-mono font-semibold text-[#0B1220] dark:text-white">
                  {rec.id} · {rec.vendor}
                </p>
                <p className="text-slate-500 dark:text-slate-400">Amount: {fmt(rec.amountUSD)}</p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                    rec.status === 'Matched'
                      ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                      : rec.status === 'Variance'
                        ? 'bg-rose-500/10 text-rose-700 dark:text-rose-400'
                        : 'bg-amber-500/10 text-amber-700 dark:text-amber-400'
                  }`}
                >
                  {rec.status}
                </span>
                {rec.status !== 'Matched' && (
                  <button
                    type="button"
                    onClick={() => resolveVariance(rec.id)}
                    className="min-h-[30px] px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 font-semibold hover:border-[#1D4ED8] cursor-pointer"
                  >
                    Approve &amp; Match
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Human Resource Management Software (Simplified Automated Dashboard)     */
/* -------------------------------------------------------------------------- */

function HrmsDemo({ currency }: { currency: CurrencyCode }) {
  const [tab, setTab] = useState<'attendance' | 'leaves' | 'payroll'>('attendance');
  const [dept, setDept] = useState('All');
  const [query, setQuery] = useState('');
  const [payrollRun, setPayrollRun] = useState(false);

  const [staff, setStaff] = useState([
    { id: 'EMP-01', name: 'Aarav Sen', role: 'Full-Stack Developer', dept: 'Engineering', status: 'Present' as 'Present' | 'Remote' | 'Absent', salaryUSD: 780 },
    { id: 'EMP-02', name: 'Priya Das', role: 'Operations Lead', dept: 'Operations', status: 'Present' as 'Present' | 'Remote' | 'Absent', salaryUSD: 640 },
    { id: 'EMP-03', name: 'Rohan Mehta', role: 'Growth Specialist', dept: 'Sales', status: 'Remote' as 'Present' | 'Remote' | 'Absent', salaryUSD: 520 },
    { id: 'EMP-04', name: 'Ananya Roy', role: 'HR Coordinator', dept: 'HR', status: 'Present' as 'Present' | 'Remote' | 'Absent', salaryUSD: 490 },
    { id: 'EMP-05', name: 'Vikram Bose', role: 'QA Engineer', dept: 'Engineering', status: 'Absent' as 'Present' | 'Remote' | 'Absent', salaryUSD: 560 },
  ]);

  const [leaves, setLeaves] = useState([
    { id: 'LV-11', name: 'Vikram Bose', type: 'Sick Leave', days: '1 Day (Today)', status: 'Pending' as 'Pending' | 'Approved' | 'Declined' },
    { id: 'LV-12', name: 'Rohan Mehta', type: 'Casual Leave', days: '2 Days (Next Thu–Fri)', status: 'Pending' as 'Pending' | 'Approved' | 'Declined' },
  ]);

  const filteredStaff = useMemo(
    () =>
      staff.filter(
        (s) =>
          (dept === 'All' || s.dept === dept) &&
          (s.name.toLowerCase().includes(query.toLowerCase()) ||
            s.role.toLowerCase().includes(query.toLowerCase())),
      ),
    [staff, dept, query],
  );

  const presentCount = staff.filter((s) => s.status !== 'Absent').length;
  const attendancePct = Math.round((presentCount / staff.length) * 100);
  const pendingLeaves = leaves.filter((l) => l.status === 'Pending').length;
  const totalPayrollUSD = staff.reduce((sum, s) => sum + s.salaryUSD, 0);
  const fmt = (usd: number) =>
    currency === 'INR' ? `₹${(usd * 85).toLocaleString('en-IN')}` : `$${usd.toLocaleString('en-US')}`;

  const cycleStatus = (id: string) => {
    setStaff((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const order: Array<'Present' | 'Remote' | 'Absent'> = ['Present', 'Remote', 'Absent'];
        const next = order[(order.indexOf(s.status) + 1) % order.length];
        return { ...s, status: next };
      }),
    );
  };

  const handleLeave = (id: string, status: 'Approved' | 'Declined') => {
    setLeaves((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard icon={Users} label="Active Team" value={`${staff.length} Staff`} sub="4 departments synced" />
        <KpiCard icon={CheckCircle2} label="Today's Attendance" value={`${attendancePct}%`} sub={`${presentCount} checked in / remote`} accent />
        <KpiCard icon={Clock} label="Pending Leaves" value={`${pendingLeaves}`} sub="1-click approval queue" />
        <KpiCard icon={CreditCard} label="Monthly Payroll" value={fmt(totalPayrollUSD)} sub={payrollRun ? 'Payslips auto-queued' : 'Ready for auto-run'} />
      </div>

      {/* Simplified HRMS Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex p-1 rounded-xl bg-white dark:bg-[#0D1526] border border-slate-200 dark:border-slate-800 gap-1">
          {[
            { id: 'attendance', label: 'Attendance & Directory' },
            { id: 'leaves', label: `Leave Approvals (${pendingLeaves})` },
            { id: 'payroll', label: 'Automated Payroll' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                tab === t.id
                  ? 'bg-[#0B1220] dark:bg-white text-white dark:text-[#0B1220]'
                  : 'text-slate-600 dark:text-slate-300 hover:text-[#0B1220] dark:hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'attendance' && (
        <div className="p-4 rounded-xl bg-white dark:bg-[#0D1526] border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="relative flex-1 max-w-xs">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search employee or role..."
                className="w-full min-h-[36px] pl-8 pr-3 rounded-lg bg-[#F6F7F9] dark:bg-[#070C16] border border-slate-200 dark:border-slate-800 text-xs"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['All', 'Engineering', 'Operations', 'Sales', 'HR'].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDept(d)}
                  className={`min-h-[32px] px-2.5 rounded-lg text-xs font-medium border cursor-pointer ${
                    dept === d
                      ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                      : 'bg-[#F6F7F9] dark:bg-[#070C16] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            {filteredStaff.map((emp) => (
              <div
                key={emp.id}
                className="p-3 rounded-xl bg-[#F6F7F9] dark:bg-[#070C16] border border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div>
                  <p className="font-display font-bold text-[#0B1220] dark:text-white">
                    {emp.name}{' '}
                    <span className="font-mono font-normal text-slate-400">· {emp.id}</span>
                  </p>
                  <p className="text-slate-500 dark:text-slate-400">
                    {emp.role} · {emp.dept}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                      emp.status === 'Present'
                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                        : emp.status === 'Remote'
                          ? 'bg-blue-500/10 text-[#1D4ED8] dark:text-[#60A5FA]'
                          : 'bg-rose-500/10 text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {emp.status}
                  </span>
                  <button
                    type="button"
                    onClick={() => cycleStatus(emp.id)}
                    className="min-h-[30px] px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 font-semibold hover:border-[#1D4ED8] cursor-pointer"
                  >
                    Toggle Status
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'leaves' && (
        <div className="p-4 rounded-xl bg-white dark:bg-[#0D1526] border border-slate-200 dark:border-slate-800 space-y-2.5">
          {leaves.map((lv) => (
            <div
              key={lv.id}
              className="p-3 rounded-xl bg-[#F6F7F9] dark:bg-[#070C16] border border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs"
            >
              <div>
                <p className="font-display font-bold text-[#0B1220] dark:text-white">
                  {lv.name} · {lv.type}
                </p>
                <p className="text-slate-500 dark:text-slate-400">{lv.days}</p>
              </div>
              <div className="flex items-center gap-2">
                {lv.status === 'Pending' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => handleLeave(lv.id, 'Approved')}
                      className="min-h-[32px] px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLeave(lv.id, 'Declined')}
                      className="min-h-[32px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 font-semibold cursor-pointer"
                    >
                      Decline
                    </button>
                  </>
                ) : (
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                      lv.status === 'Approved'
                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                        : 'bg-rose-500/10 text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {lv.status}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'payroll' && (
        <div className="p-4 rounded-xl bg-white dark:bg-[#0D1526] border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-display text-sm font-bold text-[#0B1220] dark:text-white">
                Automated Monthly Payroll Summary
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Auto-computes attendance deductions &amp; dispatches PDF payslips.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPayrollRun(true)}
              className="min-h-[36px] px-4 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-semibold cursor-pointer"
            >
              {payrollRun ? 'Payroll Run Completed' : 'Run Automated Payroll Preview'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-[#F6F7F9] dark:bg-[#070C16] border border-slate-200/80 dark:border-slate-800">
              <p className="text-slate-500">Gross Payout</p>
              <p className="mt-1 font-mono text-base font-bold text-[#0B1220] dark:text-white">
                {fmt(totalPayrollUSD)}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#F6F7F9] dark:bg-[#070C16] border border-slate-200/80 dark:border-slate-800">
              <p className="text-slate-500">Standard Deductions</p>
              <p className="mt-1 font-mono text-base font-bold text-[#0B1220] dark:text-white">
                {fmt(Math.round(totalPayrollUSD * 0.08))}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#F6F7F9] dark:bg-[#070C16] border border-slate-200/80 dark:border-slate-800">
              <p className="text-slate-500">Net Disbursement</p>
              <p className="mt-1 font-mono text-base font-bold text-emerald-600 dark:text-emerald-400">
                {fmt(Math.round(totalPayrollUSD * 0.92))}
              </p>
            </div>
          </div>

          {payrollRun && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-800 dark:text-emerald-300">
              Automated payroll batch verified for {staff.length} employees. Payslips &amp; bank transfer sheet generated.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Shared KPI Card                                                            */
/* -------------------------------------------------------------------------- */

function KpiCard({
  icon: Icon,
  label,
  value,
  sub,
  accent = false,
}: {
  icon: typeof Activity;
  label: string;
  value: string;
  sub: string;
  accent?: boolean;
}) {
  return (
    <div className="p-3.5 rounded-xl bg-white dark:bg-[#0D1526] border border-slate-200 dark:border-slate-800">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{label}</span>
        <Icon
          className={`w-4 h-4 ${accent ? 'text-[#1D4ED8] dark:text-[#60A5FA]' : 'text-slate-400'}`}
          aria-hidden="true"
        />
      </div>
      <p
        className={`mt-1 font-display text-lg sm:text-xl font-bold tabular-nums ${
          accent ? 'text-[#1D4ED8] dark:text-[#60A5FA]' : 'text-[#0B1220] dark:text-white'
        }`}
      >
        {value}
      </p>
      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{sub}</p>
    </div>
  );
}

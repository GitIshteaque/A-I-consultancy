export type PageId = 'home' | 'services' | 'work' | 'about' | 'jobs' | 'contact';

export type CurrencyCode = 'USD' | 'INR';

export type JobCategory = 'all' | 'engineering' | 'marketing' | 'design' | 'internship';

export type ServiceCategory =
  | 'all'
  | 'portfolio'
  | 'development'
  | 'ai-data'
  | 'cloud-security'
  | 'growth-strategy';

export interface CouponDefinition {
  code: string;
  discountPercent: number;
  label: string;
  description: string;
  badgeText: string;
}

export interface CompanyService {
  id: string;
  index: string;
  title: string;
  category: Exclude<ServiceCategory, 'all'>;
  categoryLabel: string;
  summary: string;
  description: string;
  features: string[];
  deliverables: string[];
  /** Typical agency market benchmark in USD (anchor rate) */
  marketAnchorUSD: number;
  /** Standard A&I Consultancy direct price in USD (before coupon) */
  standardPriceUSD: number;
  /** Minimum feasible bid floor in USD for the Make-an-Offer engine */
  minBidFloorUSD: number;
  billingUnit: string;
  timeline: string;
  baseWeeks: number;
  highlightTag?: string;
}

export interface PricingPackage {
  id: string;
  name: string;
  tagline: string;
  marketAnchorUSD: number;
  standardPriceUSD: number;
  billingLabel: string;
  timeline: string;
  bestFor: string;
  recommended?: boolean;
  studentSpecial?: boolean;
  included: string[];
}

export interface CompanyFeature {
  index: string;
  title: string;
  description: string;
}

export interface ProcessStep {
  id: string;
  number: string;
  title: string;
  duration: string;
  summary: string;
  checklist: string[];
  outcome: string;
}

export interface CompanyProject {
  id: string;
  index: string;
  category: string;
  filterKey: 'automation' | 'software' | 'marketing' | 'consulting';
  demoLabel?: string;
  title: string;
  client: string;
  image?: string;
  imageAlt?: string;
  primaryMetric: string;
  primaryMetricLabel: string;
  secondaryMetric: string;
  secondaryMetricLabel: string;
  budgetRangeUSD: string;
  budgetRangeINR: string;
  duration: string;
  techStack: string[];
  challenge: string;
  solution: string;
  beforeState: string;
  afterState: string;
  deliverables: string[];
}

export interface Testimonial {
  id: string;
  quote: string;
  extendedNote: string;
  author: string;
  role: string;
  organization: string;
  initials: string;
  context: string;
}

export interface Pillar3DInfo {
  id: string;
  index: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  summary: string;
  targetPage: PageId;
  ctaLabel: string;
  serviceMatch: string;
  metrics: { label: string; value: string }[];
  accentHex: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface CofounderDeliverable {
  id: string;
  index: string;
  tag: string;
  metric: string;
  metricLabel: string;
  title: string;
  summary: string;
  highlights: string[];
  liveUrl: string;
  ctaLabel: string;
}

export interface JobOpening {
  id: string;
  index: string;
  title: string;
  department: Exclude<JobCategory, 'all'>;
  departmentLabel: string;
  type: string;
  location: string;
  compensation: string;
  leadName: string;
  leadRole: string;
  summary: string;
  responsibilities: string[];
  requirements: string[];
  whatsappTarget: string;
}

export function buildDirectWhatsAppUrl(phoneDigits: string, message: string): string {
  return `https://wa.me/${phoneDigits}?text=${encodeURIComponent(message)}`;
}

export const USD_TO_INR_RATE = 85;

export const COUPONS: CouponDefinition[] = [
  {
    code: 'FIRST100',
    discountPercent: 60,
    label: '60% OFF Launch Offer',
    description: 'Flat 60% off for our first 100 direct clients—unlocks Student Portfolios at $20!',
    badgeText: 'FIRST100 · 60% OFF',
  },
  {
    code: 'LAUNCH40',
    discountPercent: 40,
    label: '40% OFF Business Build',
    description: '40% off business websites, mobile apps, and workflow automation builds.',
    badgeText: 'LAUNCH40 · 40% OFF',
  },
  {
    code: 'STUDENT25',
    discountPercent: 25,
    label: '25% OFF Academic / Career',
    description: '25% off portfolios, resume sites, and career launch packages.',
    badgeText: 'STUDENT25 · 25% OFF',
  },
];

export function findCoupon(code: string | null | undefined): CouponDefinition | null {
  if (!code) return null;
  const normalized = code.trim().toUpperCase();
  return COUPONS.find((c) => c.code === normalized) ?? null;
}

export function convertFromUSD(amountUSD: number, currency: CurrencyCode): number {
  if (currency === 'USD') return Math.round(amountUSD);
  // Clean Indian-market rounding to nearest ₹50 for readability (or ₹10 for small amounts)
  const raw = amountUSD * USD_TO_INR_RATE;
  if (raw < 2500) return Math.round(raw / 10) * 10;
  return Math.round(raw / 50) * 50;
}

export function formatMoney(amountUSD: number, currency: CurrencyCode): string {
  const val = convertFromUSD(amountUSD, currency);
  if (currency === 'USD') {
    return `$${val.toLocaleString('en-US')}`;
  }
  return `₹${val.toLocaleString('en-IN')}`;
}

export function formatDirectAmount(amount: number, currency: CurrencyCode): string {
  const rounded = Math.round(amount);
  if (currency === 'USD') {
    return `$${rounded.toLocaleString('en-US')}`;
  }
  return `₹${rounded.toLocaleString('en-IN')}`;
}

export function getDiscountedUSD(standardUSD: number, couponCode: string | null): number {
  const coupon = findCoupon(couponCode);
  if (!coupon) return standardUSD;
  return Math.max(1, Math.round(standardUSD * (1 - coupon.discountPercent / 100)));
}

export interface BidEvaluation {
  status: 'high' | 'negotiable' | 'low';
  headline: string;
  detail: string;
  suggestedMinUSD: number;
}

export function evaluateClientBid(
  bidAmountInCurrentCurrency: number,
  currency: CurrencyCode,
  service: CompanyService,
  couponCode: string | null,
): BidEvaluation {
  const bidUSD =
    currency === 'USD'
      ? bidAmountInCurrentCurrency
      : bidAmountInCurrentCurrency / USD_TO_INR_RATE;
  const discountedUSD = getDiscountedUSD(service.standardPriceUSD, couponCode);
  const floorUSD = Math.min(service.minBidFloorUSD, Math.round(discountedUSD * 0.8));

  if (bidUSD >= discountedUSD * 0.92) {
    return {
      status: 'high',
      headline: 'High Acceptance Probability — Fast-Track Eligible',
      detail:
        'Your offer aligns closely with our direct delivery budget. Send it on WhatsApp now to lock your slot and milestone schedule.',
      suggestedMinUSD: discountedUSD,
    };
  }
  if (bidUSD >= floorUSD) {
    return {
      status: 'negotiable',
      headline: 'Feasible Offer — Open to Review',
      detail:
        'Your bid is within our negotiable range. Send it on WhatsApp and we can likely match it with a clean Phase-1 scope.',
      suggestedMinUSD: floorUSD,
    };
  }
  return {
    status: 'low',
    headline: 'Below Direct Cost — Try Our Suggested Floor',
    detail: `To keep quality high, our feasible floor for ${service.title} starts around ${formatMoney(floorUSD, currency)}. Message us on WhatsApp so we can tailor a lighter starter option.`,
    suggestedMinUSD: floorUSD,
  };
}

export const COMPANY_INFO = {
  name: 'A&I Consultancy',
  tagline: 'Your Partner in Business Growth and Automation',
  subTagline:
    'Simple, affordable websites from $20 for students & job seekers, plus business apps, AI automation, and growth consulting—with 60% launch savings and instant WhatsApp support.',
  serviceAreaShort: 'Kolkata Client-Location Visits · Global Remote',
  visitPolicy:
    'No walk-in office required — Personal on-site visits are available directly at your location in Kolkata & nearby areas, plus live Zoom / Google Meet / WhatsApp consultations worldwide.',
  googleMapsShareUrl: 'https://share.google/cjNlXFqgK027PHbnR',
  founderWebsiteUrl: 'https://iai-zeta.vercel.app/',
  email: 'ishteaqueofficial@gmail.com',
  phoneDisplay: '+91 8617 273 074',
  phoneHref: 'tel:+918617273074',
  whatsappNumber: '918617273074',
  availabilityHours: 'Monday – Saturday, 9:00 AM – 8:00 PM IST',
  studioImage: '/src/assets/images/hero_studio_architecture_1796280126772.jpg',
};

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${COMPANY_INFO.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const COMPANY_STATS = [
  { value: '$20', label: 'Student & job-seeker portfolio (with FIRST100)' },
  { value: '60% OFF', label: 'Flat launch discount using code FIRST100' },
  { value: '3–5 Days', label: 'Fast turnaround on starter & portfolio builds' },
  { value: '24 hrs', label: 'Direct WhatsApp quote & bid response' },
];

export const CAPABILITY_RIBBON = [
  '$20 Student & Job Portfolios',
  'Business Websites & E-Commerce',
  'Android & iOS Mobile Apps',
  'AI Chatbots & Automation',
  'Bid Your Own Project Price',
  'UI/UX Product Design',
  'Digital Marketing & SEO',
  'Cloud & DevOps',
  'Client-Location Visits (Kolkata)',
];

export const COMPANY_FEATURES: CompanyFeature[] = [
  {
    index: '01',
    title: 'Clear, Affordable Pricing',
    description:
      'Simple USD & INR pricing starting at $20 for student portfolios, with 60% launch savings via FIRST100 and zero hidden charges.',
  },
  {
    index: '02',
    title: 'Make Your Own Price Offer',
    description:
      'Working on a specific budget? Submit your own offer price for any service and get an instant feasibility check.',
  },
  {
    index: '03',
    title: 'Personal Visit at Your Location',
    description:
      'No walk-in office needed. We meet you on-site at your Kolkata home, shop, or workplace—or connect on WhatsApp & Zoom worldwide.',
  },
  {
    index: '04',
    title: 'Direct Founder-Led Delivery',
    description:
      'Fast, practical engineering across websites, Android apps, AI automation, and digital growth—delivered on clear timelines.',
  },
];

// 6 Interactive 3D Studio Endpoints covering every page & offering inside the walkable plaza
export const PILLARS_3D: Pillar3DInfo[] = [
  {
    id: 'portfolios-pricing',
    index: '01',
    shortLabel: '$20 Portfolios',
    title: '$20 Portfolios & Packages',
    subtitle: 'Student, Job-Seeker & Starter Plans',
    summary:
      'Get a recruiter-ready personal portfolio from $20 with code FIRST100 (60% OFF), or pick transparent USD/INR business packages and make your own price offer.',
    targetPage: 'services',
    ctaLabel: 'Open Pricing',
    serviceMatch: 'Student & Job-Seeker Portfolio Website',
    metrics: [
      { label: 'With FIRST100', value: '$20 (₹1,700)' },
      { label: 'Delivery', value: '3–5 Days' },
    ],
    accentHex: '#2563EB',
  },
  {
    id: 'web-apps-ai',
    index: '02',
    shortLabel: 'Web, Apps & AI',
    title: 'Web, Mobile Apps & AI',
    subtitle: 'E-Commerce, Android/iOS & Automation',
    summary:
      'Fast business websites, Android/iOS apps, WhatsApp chatbots, cloud hosting, and workflow automation engineered for real operational savings.',
    targetPage: 'services',
    ctaLabel: 'Browse Services',
    serviceMatch: 'AI Solutions & Automation',
    metrics: [
      { label: 'Launch Savings', value: '60% OFF' },
      { label: 'Efficiency Gain', value: 'Up to +60%' },
    ],
    accentHex: '#0284C7',
  },
  {
    id: 'work-bi',
    index: '03',
    shortLabel: 'Projects & BI',
    title: 'Projects & Live BI Decks',
    subtitle: 'Case Studies, CRM & Tally Analytics',
    summary:
      'Inspect completed automation, e-commerce (+200% sales), and marketing (+300% ROI) case studies plus Co-Founder Zoya Naushad’s live BI dashboards.',
    targetPage: 'work',
    ctaLabel: 'View Work',
    serviceMatch: 'Digital Marketing',
    metrics: [
      { label: 'Peak Client ROI', value: '+300%' },
      { label: 'Live Showcases', value: '4 Projects · 4 BI' },
    ],
    accentHex: '#4F46E5',
  },
  {
    id: 'founders-about',
    index: '04',
    shortLabel: 'Founders & About',
    title: 'Founders & Studio Story',
    subtitle: 'Ishteaque Ahmed & Zoya Naushad',
    summary:
      'Meet Managing Director Ishteaque Ahmed (Engineering & Strategy) and Co-Founder Zoya Naushad (Head of Marketing), with direct links to both portfolios.',
    targetPage: 'about',
    ctaLabel: 'Meet Founders',
    serviceMatch: 'IT Consulting',
    metrics: [
      { label: 'Leadership', value: 'Direct Access' },
      { label: 'Service Model', value: 'Kolkata & Remote' },
    ],
    accentHex: '#0EA5E9',
  },
  {
    id: 'jobs-internships',
    index: '05',
    shortLabel: 'Jobs & Interns',
    title: 'Jobs, Internships & Freelance',
    subtitle: 'First Internship · Freelancers · Core Roles',
    summary:
      'College students can land their very first real-world internship (no prior experience needed), or join as a freelancer or core builder with 30-sec Quick Apply.',
    targetPage: 'jobs',
    ctaLabel: 'Open Jobs',
    serviceMatch: 'Careers & Internships',
    metrics: [
      { label: 'Tracks', value: 'Intern · Freelance' },
      { label: 'Quick Apply', value: '30 sec WhatsApp' },
    ],
    accentHex: '#10B981',
  },
  {
    id: 'whatsapp-quote',
    index: '06',
    shortLabel: 'WhatsApp & Quote',
    title: 'WhatsApp, Bids & Visits',
    subtitle: '24 hr Reply · Client-Location Visits',
    summary:
      'Send your brief or custom price bid directly on WhatsApp, or book a personal on-site visit at your Kolkata location with zero walk-in office hassle.',
    targetPage: 'contact',
    ctaLabel: 'Get Quote',
    serviceMatch: 'Custom Project Quote',
    metrics: [
      { label: 'Response Time', value: 'Within 24 hrs' },
      { label: 'Visits', value: 'At Your Location' },
    ],
    accentHex: '#F59E0B',
  },
];

// All 11 Indian-market researched services (USD default + INR conversion, 60% OFF via FIRST100)
export const COMPANY_SERVICES: CompanyService[] = [
  {
    id: 'student-portfolio',
    index: '01',
    title: 'Student & Job-Seeker Portfolio Website',
    category: 'portfolio',
    categoryLabel: 'Student & Career',
    summary:
      'Stand-out personal portfolio & interactive resume website built for students, freshers, and job applicants—starts at just $20 with FIRST100.',
    description:
      'Get shortlisted faster by recruiters with a fast, mobile-ready personal website featuring your projects, downloadable CV, skills timeline, WhatsApp/LinkedIn contact buttons, and free lifetime static hosting setup.',
    features: [
      'Custom responsive design for Android & recruiter laptops',
      'Project showcase, skills matrix & interactive resume section',
      'Direct WhatsApp, LinkedIn, GitHub & email integration',
      'Free hosting deployment (Vercel/Netlify) + SEO setup',
    ],
    deliverables: [
      'Live deployed portfolio URL in 3–5 days',
      'Full clean source code + easy edit instructions',
      'ATS-friendly resume download button & QR code',
    ],
    marketAnchorUSD: 120,
    standardPriceUSD: 50,
    minBidFloorUSD: 18,
    billingUnit: 'one-time',
    timeline: '3–5 Days',
    baseWeeks: 1,
    highlightTag: 'Starts at $20 with FIRST100',
  },
  {
    id: 'web-development',
    index: '02',
    title: 'Business Website & E-Commerce',
    category: 'development',
    categoryLabel: 'Web & Mobile',
    summary:
      'High-converting business websites, online stores, CMS portals, and Android-first Progressive Web Apps.',
    description:
      'Engineered to win customers on Indian 4G/5G smartphones and global desktops—complete with WhatsApp ordering, payment gateways (Razorpay/UPI/Stripe), admin dashboards, and on-page SEO.',
    features: [
      '5–15 responsive pages built mobile-first for Android',
      'WhatsApp lead routing, UPI/Razorpay/Stripe checkout',
      'Fast CMS/admin panel for products & content updates',
      'Light/Dark mode, animations & Google SEO readiness',
    ],
    deliverables: [
      'Complete production source code & live deployment',
      'Mobile speed & technical SEO setup',
      '30-day post-launch support & team walkthrough',
    ],
    marketAnchorUSD: 450,
    standardPriceUSD: 199,
    minBidFloorUSD: 65,
    billingUnit: 'per project',
    timeline: '1–3 Weeks',
    baseWeeks: 2,
    highlightTag: 'Most Booked',
  },
  {
    id: 'mobile-applications',
    index: '03',
    title: 'Mobile Applications (Android & iOS)',
    category: 'development',
    categoryLabel: 'Web & Mobile',
    summary:
      'Smooth Android & cross-platform mobile apps for delivery, bookings, retail stores, and internal business teams.',
    description:
      'Built specifically for everyday Android performance with offline caching, push notifications, clean thumb-zone navigation, and complete Google Play Store publishing support.',
    features: [
      'Cross-platform Android & iOS (Flutter / React Native / PWA)',
      'User login, live notifications & payment gateway',
      'Cloud database & real-time admin dashboard sync',
      'Google Play Store submission & crash monitoring',
    ],
    deliverables: [
      'Signed Android APK/AAB & Play Store listing kit',
      'Backend API & database setup',
      '45-day post-launch bug-fix warranty',
    ],
    marketAnchorUSD: 1200,
    standardPriceUSD: 499,
    minBidFloorUSD: 165,
    billingUnit: 'per app',
    timeline: '4–7 Weeks',
    baseWeeks: 5,
  },
  {
    id: 'ui-ux-design',
    index: '04',
    title: 'UI/UX Product Design',
    category: 'growth-strategy',
    categoryLabel: 'Design & Growth',
    summary:
      'Clean Figma wireframes, clickable mobile/web prototypes, design systems, and conversion redesigns.',
    description:
      'Turn confusing apps or outdated websites into crisp, intuitive experiences tested on Android viewports and desktop screens—delivered ready for instant engineering handoff.',
    features: [
      'User flow mapping & conversion friction audit',
      'Clickable Figma prototypes for mobile & desktop',
      'Complete typography, color & reusable component kit',
      'WCAG contrast & thumb-reach accessibility polish',
    ],
    deliverables: [
      'Interactive clickable Figma prototype link',
      'Complete brand UI kit & asset exports',
      'Developer-ready spacing & style specs',
    ],
    marketAnchorUSD: 350,
    standardPriceUSD: 149,
    minBidFloorUSD: 49,
    billingUnit: 'per sprint',
    timeline: '1–2 Weeks',
    baseWeeks: 1,
  },
  {
    id: 'ai-solutions',
    index: '05',
    title: 'AI Solutions & Automation',
    category: 'ai-data',
    categoryLabel: 'AI & Data',
    summary:
      'WhatsApp & website AI chatbots, workflow automation, lead qualification bots, and automated invoicing.',
    description:
      'Cut hours of repetitive daily work using practical AI agents, Make/Zapier/Python pipelines, and smart WhatsApp customer support assistants trained on your business catalog.',
    features: [
      '24/7 WhatsApp & website AI customer support bot',
      'Automated CRM lead capture, invoicing & follow-ups',
      'Document / PDF / spreadsheet extraction workflows',
      'Seamless integration with existing tools & APIs',
    ],
    deliverables: [
      'Live automation pipeline with error fallbacks',
      'Custom knowledge base & prompt safety setup',
      'Staff training & live performance dashboard',
    ],
    marketAnchorUSD: 900,
    standardPriceUSD: 349,
    minBidFloorUSD: 115,
    billingUnit: 'per system',
    timeline: '2–4 Weeks',
    baseWeeks: 3,
    highlightTag: 'High ROI',
  },
  {
    id: 'digital-marketing',
    index: '06',
    title: 'Digital Marketing & Local SEO',
    category: 'growth-strategy',
    categoryLabel: 'Design & Growth',
    summary:
      'Google Business ranking, technical SEO, Meta/Google Ads, and conversion-tracked lead generation.',
    description:
      'Designed for Indian SMBs and global brands seeking predictable daily inquiries—pairing local search ranking, targeted ad campaigns, and transparent weekly lead reports.',
    features: [
      'On-page, technical & Google Maps local SEO',
      'High-intent Google Search & Meta/Instagram Ads',
      'WhatsApp click-to-chat ad funnel setup',
      'Weekly transparent ROI & lead cost tracking',
    ],
    deliverables: [
      'Keyword, competitor & ad-account audit',
      'Active campaign optimization & creative copy',
      'Live monthly lead & ROI report',
    ],
    marketAnchorUSD: 300,
    standardPriceUSD: 149,
    minBidFloorUSD: 50,
    billingUnit: 'per month',
    timeline: 'Monthly Retainer',
    baseWeeks: 4,
  },
  {
    id: 'data-analytics',
    index: '07',
    title: 'Data Analytics & BI Dashboards',
    category: 'ai-data',
    categoryLabel: 'AI & Data',
    summary:
      'Live executive sales, inventory, and finance dashboards replacing messy manual spreadsheets.',
    description:
      'Unify sales records, ad spend, stock levels, and operational costs into clean mobile-friendly BI dashboards with automated daily/weekly variance alerts.',
    features: [
      'Automated spreadsheet & database ETL cleaning',
      'Interactive Power BI / Looker / custom web dashboards',
      'Revenue forecasting & cost-leakage alerts',
      'Automated WhatsApp/email KPI digest reports',
    ],
    deliverables: [
      'Live auto-refreshing BI dashboard',
      'Data pipeline documentation',
      'Team walkthrough session',
    ],
    marketAnchorUSD: 650,
    standardPriceUSD: 249,
    minBidFloorUSD: 85,
    billingUnit: 'per setup',
    timeline: '2–3 Weeks',
    baseWeeks: 2,
  },
  {
    id: 'cloud-solutions',
    index: '08',
    title: 'Cloud Solutions & DevOps',
    category: 'cloud-security',
    categoryLabel: 'Cloud & Security',
    summary:
      'AWS/GCP/Vercel deployment, automated backups, CI/CD pipelines, and cloud bill reduction.',
    description:
      'Eliminate slow servers and surprise cloud bills with clean auto-scaling architecture, SSL security, zero-downtime deployment pipelines, and automated daily backups.',
    features: [
      'AWS, Google Cloud, Azure & Vercel migration',
      'Automated CI/CD deployment & staging previews',
      'Database backups & uptime alert monitoring',
      'Monthly cloud cost optimization audit',
    ],
    deliverables: [
      'Production cloud setup & architecture diagram',
      'Automated backup & recovery scripts',
      'Monthly cost-reduction checklist',
    ],
    marketAnchorUSD: 700,
    standardPriceUSD: 279,
    minBidFloorUSD: 95,
    billingUnit: 'per engagement',
    timeline: '1–3 Weeks',
    baseWeeks: 2,
  },
  {
    id: 'it-consulting',
    index: '09',
    title: 'IT & Process Consulting',
    category: 'growth-strategy',
    categoryLabel: 'Design & Growth',
    summary:
      'Workflow audits, software stack selection, costing optimization, and 90-day digital roadmaps.',
    description:
      'Ideal for founders and SMEs unsure which tools to buy or build. We inspect your daily operations, eliminate software waste, and map an affordable automation roadmap.',
    features: [
      'Full operational & software spend audit',
      '90-day prioritized digital transformation roadmap',
      'Vendor & tech stack comparison without bias',
      'Hands-on project management & QA oversight',
    ],
    deliverables: [
      'Cost-saving & bottleneck audit report',
      'Actionable 90-day execution blueprint',
      '2 follow-up advisory calls',
    ],
    marketAnchorUSD: 350,
    standardPriceUSD: 125,
    minBidFloorUSD: 40,
    billingUnit: 'per audit',
    timeline: '1–2 Weeks',
    baseWeeks: 1,
  },
  {
    id: 'cybersecurity',
    index: '10',
    title: 'Cybersecurity & Audit Hardening',
    category: 'cloud-security',
    categoryLabel: 'Cloud & Security',
    summary:
      'Website & API vulnerability checks, authentication hardening, SSL/firewall setup, and privacy readiness.',
    description:
      'Protect your store, customer database, and payment flows with practical security audits, OWASP vulnerability remediation, and reliable backup/recovery protocols.',
    features: [
      'Web app, API & admin-panel vulnerability audit',
      'Auth, role-permission & SSL/header hardening',
      'Automated malware/uptime alerting setup',
      'Team password & phishing hygiene playbook',
    ],
    deliverables: [
      'Prioritized vulnerability & fix report',
      'Hardened production security configuration',
      'Security maintenance checklist',
    ],
    marketAnchorUSD: 550,
    standardPriceUSD: 199,
    minBidFloorUSD: 68,
    billingUnit: 'per audit',
    timeline: '1–2 Weeks',
    baseWeeks: 2,
  },
  {
    id: 'iot-services',
    index: '11',
    title: 'IoT Services & Telemetry',
    category: 'cloud-security',
    categoryLabel: 'Cloud & Security',
    summary:
      'Connected sensor dashboards, MQTT ingestion pipelines, equipment alerts, and smart hardware portals.',
    description:
      'Connect shop-floor machines, cold-storage sensors, or smart devices to real-time Android and web monitoring dashboards with instant WhatsApp/SMS threshold alerts.',
    features: [
      'MQTT / HTTP real-time sensor ingestion backend',
      'Live device health & alert threshold dashboard',
      'Historical telemetry charts & CSV export',
      'Encrypted device-to-cloud token security',
    ],
    deliverables: [
      'Working pilot cloud backend & web dashboard',
      'Instant threshold alert rules',
      'Scalable fleet onboarding documentation',
    ],
    marketAnchorUSD: 1000,
    standardPriceUSD: 399,
    minBidFloorUSD: 140,
    billingUnit: 'per pilot',
    timeline: '3–5 Weeks',
    baseWeeks: 4,
  },
];

export const PRICING_PACKAGES: PricingPackage[] = [
  {
    id: 'student-career',
    name: 'Student & Job-Seeker Portfolio',
    tagline: 'Launch a recruiter-ready personal portfolio website at $20 with code FIRST100.',
    marketAnchorUSD: 120,
    standardPriceUSD: 50,
    billingLabel: 'One-time fixed price',
    timeline: '3–5 Days',
    bestFor: 'Students, freshers & job seekers',
    studentSpecial: true,
    included: [
      'Mobile-first portfolio & interactive resume page',
      'Projects showcase & downloadable CV button',
      'WhatsApp, LinkedIn & GitHub links + free hosting',
    ],
  },
  {
    id: 'starter',
    name: 'Business Starter Website',
    tagline: 'Everything a local shop, clinic, or startup needs to get customers online.',
    marketAnchorUSD: 450,
    standardPriceUSD: 199,
    billingLabel: 'One-time fixed price',
    timeline: '1–2 Weeks',
    bestFor: 'Local businesses, clinics & startups',
    included: [
      'Custom 5-page Android-first website (Light & Dark)',
      'WhatsApp lead button & Google Maps integration',
      'SEO setup + 30 days free post-launch support',
    ],
  },
  {
    id: 'growth',
    name: 'Growth, E-Commerce & AI',
    tagline: 'Full custom online store or mobile app paired with WhatsApp AI automation.',
    marketAnchorUSD: 1200,
    standardPriceUSD: 499,
    billingLabel: 'Fixed milestone price',
    timeline: '3–5 Weeks',
    bestFor: 'Retail brands, D2C stores & growing teams',
    recommended: true,
    included: [
      'E-commerce store or Android/iOS companion app',
      'UPI / Razorpay / Stripe payments + admin panel',
      'WhatsApp AI support bot + 60 days support',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise Transformation',
    tagline: 'Custom multi-module software, BI analytics, cloud setup, and security.',
    marketAnchorUSD: 2500,
    standardPriceUSD: 999,
    billingLabel: 'Custom milestone scope',
    timeline: '6–8 Weeks',
    bestFor: 'Manufacturing, logistics & scaling firms',
    included: [
      'Process audit & custom software / BI dashboards',
      'AWS/GCP cloud setup & security hardening',
      'Dedicated support & personal Kolkata visits',
    ],
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    id: 'discovery',
    number: '01',
    title: 'Chat & Lock Price',
    duration: 'Day 1',
    summary:
      'Quick WhatsApp chat, Zoom call, or personal visit at your Kolkata location to apply FIRST100 or agree on your custom bid.',
    checklist: [
      'Confirm your goals & exact feature list',
      'Apply FIRST100 (60% OFF) or review your offer bid',
      'Agree on clear fixed price & delivery date',
    ],
    outcome: 'Confirmed scope, price & start date',
  },
  {
    id: 'planning',
    number: '02',
    title: 'Wireframe & Prototype',
    duration: 'Days 3–5',
    summary:
      'Clickable Android-first & desktop preview so you see the exact look, flow, and content before full engineering starts.',
    checklist: [
      'Mobile-first Android & desktop layout preview',
      'Database, WhatsApp, payment & automation architecture',
      'Quick feedback tweaks before coding begins',
    ],
    outcome: 'Approved interactive design & milestone plan',
  },
  {
    id: 'execution',
    number: '03',
    title: 'Build, Test & Preview',
    duration: 'Core Sprint',
    summary:
      'Clean production code pushed to a live staging link so you can test directly on your Android phone at every step.',
    checklist: [
      'Responsive UI, fast load speed & clean code architecture',
      'Real-device Android testing across screen sizes & 4G',
      'SEO, security & payment/WhatsApp flow verification',
    ],
    outcome: 'Verified staging link ready for launch approval',
  },
  {
    id: 'support',
    number: '04',
    title: 'Launch & Ongoing Support',
    duration: 'Ongoing',
    summary:
      'Zero-downtime deployment to your domain, full handover training, and dedicated WhatsApp support after go-live.',
    checklist: [
      'Domain, SSL, analytics & Google indexing setup',
      'Simple admin guide & full source code ownership',
      'Post-launch WhatsApp support window included',
    ],
    outcome: 'Live revenue-ready platform built to scale',
  },
];

// All 5 interactive solution blueprints & live demos with transparent market-aligned budgets
export const COMPANY_PROJECTS: CompanyProject[] = [
  {
    id: 'manufacturing-automation',
    index: '01',
    category: 'Automation',
    filterKey: 'automation',
    title: 'Manufacturing Progress & Automation',
    client: 'Floor & Shift Operations Blueprint',
    demoLabel: 'Launch Floor Monitor Demo',
    image: '/src/assets/images/work_automation_web_1796280130946.jpg',
    imageAlt: 'Workflow automation dashboard running across an Android smartphone and desktop display',
    primaryMetric: 'Real-Time',
    primaryMetricLabel: 'Batch & OEE progress tracking across production lines',
    secondaryMetric: '-40%',
    secondaryMetricLabel: 'Manual floor tallying & reporting lag reduction',
    budgetRangeUSD: '$420 – $650',
    budgetRangeINR: '₹35,700 – ₹55,250',
    duration: '5 Weeks',
    techStack: ['React / TypeScript', 'Node.js', 'Automated Alerts', 'Cloud Telemetry'],
    challenge:
      'Floor supervisors logged batch outputs and quality exceptions on paper sheets, causing delayed defect detection and high overtime costs.',
    solution:
      'Engineered an automated workflow tracking platform with real-time tablet/phone intake, automated exception alerts, and live line efficiency dashboards.',
    beforeState: 'Manual end-of-shift tallying with 24-hour reporting lag and frequent rework.',
    afterState: 'Automated live batch tracking with instant bottleneck alerts and shift exports.',
    deliverables: [
      'Automated production intake & alert engine',
      'Mobile-ready floor supervisor dashboard',
      'Automated daily cost & output reports',
    ],
  },
  {
    id: 'ecommerce-platform',
    index: '02',
    category: 'Software',
    filterKey: 'software',
    title: 'E-Commerce Platform Development',
    client: 'D2C Storefront & UPI Checkout Blueprint',
    demoLabel: 'Launch Live Storefront Demo',
    image: '/src/assets/images/hero_studio_architecture_1796280126772.jpg',
    imageAlt: 'Modern e-commerce software architecture studio workspace',
    primaryMetric: '2-Step',
    primaryMetricLabel: 'Mobile-first UPI & card checkout flow',
    secondaryMetric: '< 1.5s',
    secondaryMetricLabel: 'Instant catalog filtering & cart response',
    budgetRangeUSD: '$250 – $450',
    budgetRangeINR: '₹21,250 – ₹38,250',
    duration: '4 Weeks',
    techStack: ['React / TypeScript', 'PWA', 'UPI & Razorpay', 'WhatsApp Alerts'],
    challenge:
      'Legacy storefronts load slowly on mobile networks and suffer high cart abandonment rates among smartphone shoppers.',
    solution:
      'Built a fast mobile-first e-commerce web application with thumb-friendly product filtering, 2-step UPI/card checkout, and automated WhatsApp order alerts.',
    beforeState: 'Slow desktop-first store with clunky mobile checkout and high drop-off.',
    afterState: 'Fast mobile storefront with instant cart updates and automated WhatsApp confirmations.',
    deliverables: [
      'Custom responsive e-commerce storefront & cart',
      'Inventory & order management admin panel',
      'Payment gateway & automated WhatsApp invoice dispatch',
    ],
  },
  {
    id: 'digital-marketing-transformation',
    index: '03',
    category: 'Marketing',
    filterKey: 'marketing',
    title: 'Digital Marketing Transformation',
    client: 'Multi-Channel Growth & Attribution Blueprint',
    demoLabel: 'Launch Campaign Attribution Demo',
    image: '/src/assets/images/work_automation_web_1796280130946.jpg',
    imageAlt: 'Digital marketing ROI and multi-channel attribution analytics view',
    primaryMetric: 'Full-Funnel',
    primaryMetricLabel: 'Lead & ROAS attribution across SEO, Meta & Google',
    secondaryMetric: 'Live ROI',
    secondaryMetricLabel: 'Interactive budget allocation & CPL tracking',
    budgetRangeUSD: '$90 – $150 / mo',
    budgetRangeINR: '₹7,650 – ₹12,750 / mo',
    duration: '3-Month Sprint',
    techStack: ['Local & Technical SEO', 'Google & Meta Ads', 'WhatsApp Funnels', 'Analytics'],
    challenge:
      'Rising ad costs with untracked landing pages mean businesses cannot tell which campaigns actually produce paying customers.',
    solution:
      'Rebuilt high-converting mobile landing pages with instant WhatsApp inquiry tracking and structured SEO + targeted PPC attribution.',
    beforeState: 'Unattributed ad spend with low landing-page conversion rates.',
    afterState: 'Tracked multi-channel acquisition engine with clear per-channel ROI visibility.',
    deliverables: [
      'Technical SEO & landing page conversion overhaul',
      'Segmented PPC & remarketing ad architecture',
      'Live monthly ROI & lead attribution dashboard',
    ],
  },
  {
    id: 'business-process-optimization',
    index: '04',
    category: 'Consulting',
    filterKey: 'consulting',
    title: 'Business Process Optimization',
    client: 'Dispatch, Billing & SOP Automation Blueprint',
    demoLabel: 'Launch Operations Hub Demo',
    image: '/src/assets/images/work_academic_portal_1796280128548.jpg',
    imageAlt: 'Structured financial ledgers and operational planning binders on a minimalist desk',
    primaryMetric: 'Auto-Sync',
    primaryMetricLabel: 'Automated dispatch & invoice reconciliation workflow',
    secondaryMetric: 'Zero Lag',
    secondaryMetricLabel: 'Real-time cost-variance & bottleneck detection',
    budgetRangeUSD: '$160 – $280',
    budgetRangeINR: '₹13,600 – ₹23,800',
    duration: '3 Weeks',
    techStack: ['Process Audits', 'BI Reporting', 'Workflow Automation', 'Cloud Sheets'],
    challenge:
      'Fragmented billing, dispatch scheduling, and vendor reconciliation cause costly delays and redundant manual data entry across teams.',
    solution:
      'Conducted a complete operational and financial workflow audit, unified dispatch & invoicing templates, and automated cost-variance alerts.',
    beforeState: 'Disconnected spreadsheets and manual dispatch reconciliation every week.',
    afterState: 'Standardized, automated operational workflow with one-click invoice matching.',
    deliverables: [
      'Operational bottleneck & cost-structure audit',
      'Automated dispatch & billing workflow system',
      'Team SOP playbook & KPI review cadence',
    ],
  },
  {
    id: 'hrms-automated-dashboard',
    index: '05',
    category: 'Software',
    filterKey: 'software',
    title: 'Human Resource Management Software',
    client: 'Simplified Automated HRMS Dashboard',
    demoLabel: 'Launch HRMS Dashboard Demo',
    image: '/src/assets/images/work_academic_portal_1796280128548.jpg',
    imageAlt: 'Simplified automated HR management software dashboard for attendance, leave, and payroll',
    primaryMetric: '1-Click',
    primaryMetricLabel: 'Automated attendance sync, leave approvals & payroll preview',
    secondaryMetric: '100%',
    secondaryMetricLabel: 'Unified employee directory, shifts & payslip workflow',
    budgetRangeUSD: '$290 – $480',
    budgetRangeINR: '₹24,650 – ₹40,800',
    duration: '4 Weeks',
    techStack: ['React / TypeScript', 'Automated Payroll', 'Attendance Sync', 'Role Access'],
    challenge:
      'Growing teams waste hours every week tracking attendance in spreadsheets, chasing WhatsApp leave approvals, and calculating monthly payroll manually.',
    solution:
      'Designed a simplified automated HRMS dashboard uniting live attendance tracking, instant leave workflows, department headcount KPIs, and one-click payroll calculation.',
    beforeState: 'Scattered attendance sheets, delayed leave approvals, and error-prone manual payroll.',
    afterState: 'Clean automated HR command center handling attendance, approvals, and payroll in minutes.',
    deliverables: [
      'Simplified automated HR & attendance dashboard',
      'One-click leave approval & shift status tracker',
      'Automated monthly payroll & payslip summary engine',
    ],
  },
];

// Authentic testimonials preserved from repository
export const TESTIMONIALS: Testimonial[] = [
  {
    id: 'amir-akhtar',
    quote: "AIC's website development showcases precision and professionalism.",
    extendedNote:
      'From initial requirement gathering through deployment, A&I Consultancy delivered a clean, fast, and highly dependable digital platform with clear attention to detail.',
    author: 'Mr. Amir Akhtar',
    role: 'Director',
    organization: 'Cost Accountants of India',
    initials: 'AA',
    context: 'Website Development',
  },
  {
    id: 'nathan',
    quote: 'A visionary platform for academic growth.',
    extendedNote:
      'Their structured approach to building clear, accessible digital platforms makes complex institutional goals much easier to execute and scale.',
    author: 'Mr. Nathan',
    role: 'School Principal',
    organization: 'Academic Leadership',
    initials: 'MN',
    context: 'Digital Platform Architecture',
  },
  {
    id: 'gaurav-ghosh',
    quote: 'Exceptional clarity in educational resource design.',
    extendedNote:
      'The interface organization and content clarity stand out immediately—users can find what they need quickly without getting lost in clutter.',
    author: 'Gaurav Ghosh',
    role: 'Commerce Teacher',
    organization: "St. John's School",
    initials: 'GG',
    context: 'UI/UX & Resource Design',
  },
  {
    id: 'sabad-akhtar-khan',
    quote: 'Innovative solutions for student engagement.',
    extendedNote:
      'A&I Consultancy pairs practical technology with thoughtful user experience, producing engaging digital solutions that work reliably across mobile devices.',
    author: 'Sabad Akhtar Khan',
    role: 'Mathematician & Vice Principal',
    organization: 'Grace Liang School',
    initials: 'SK',
    context: 'Interactive Engagement Solutions',
  },
];

// Strictly scoped Leadership Profiles for the About Us page + direct portfolio URLs
export const FOUNDER_ABOUT = {
  name: 'Ishteaque Ahmed Ishaqui',
  role: 'Founder & Managing Director, A&I Consultancy',
  specialtyLine: 'Web & App Engineering · AI Automation · Digital Strategy',
  websiteUrl: 'https://iai-zeta.vercel.app/',
  websiteDisplay: 'iai-zeta.vercel.app',
  portraitImage: '/src/assets/images/founder_ishteaque_real.jpg',
  companyMission:
    'A&I Consultancy operates out of Kolkata with a lean, client-first model—eliminating expensive office overhead so startups, local businesses, students, and global clients get top-tier engineering, marketing, and advisory at fair Indian-market rates.',
  founderBio: [
    'Ishteaque Ahmed Ishaqui is the Founder & Managing Director behind A&I Consultancy. He leads full-stack web & mobile development, AI workflow automation, and practical digital strategy—turning complex requirements into fast, reliable products.',
    'Because we operate lean without walk-in office overhead, we pass those savings directly to clients—offering $20 student portfolios, 60% launch discounts, open price bidding, and personal on-site visits at your Kolkata location whenever face-to-face planning helps.',
  ],
  founderSkills: [
    {
      index: '01',
      title: 'Web & Mobile Engineering',
      description: 'Fast, responsive business websites, e-commerce stores, and Android/iOS apps.',
    },
    {
      index: '02',
      title: 'Portfolio & Brand Builds',
      description: 'Recruiter-ready $20 student, job-seeker, and executive portfolio websites.',
    },
    {
      index: '03',
      title: 'AI Bots & Automation',
      description: 'Custom WhatsApp chatbots, automated workflows, and scalable cloud deployments.',
    },
    {
      index: '04',
      title: 'Product Strategy & Scoping',
      description: 'Lean project architecture, realistic costing, and milestone-driven delivery.',
    },
  ],
};

// Verified Co-Founder & Head of Marketing profile aligned with https://zoyanaushad27-sme.github.io/zoya-naushad-portfolio/
export const COFOUNDER_ABOUT = {
  name: 'Zoya Naushad',
  initials: 'ZN',
  role: 'Co-Founder & Head of Marketing, A&I Consultancy',
  shortRole: 'Co-Founder · Head of Marketing & Sales Advisory',
  specialtyLine: 'Outbound Sales · Digital Marketing · CRM & BI Analytics',
  tenure: 'Feb 2026 – Present · Kolkata',
  websiteUrl: 'https://zoyanaushad27-sme.github.io/zoya-naushad-portfolio/',
  websiteDisplay: 'zoyanaushad27-sme.github.io',
  linkedinUrl: 'https://www.linkedin.com/in/zoya-naushad-5086b227b',
  email: 'zoyanaushad21@gmail.com',
  phoneDisplay: '+91 62918 22645',
  whatsappNumber: '916291822645',
  tagline: 'Turning everyday customer conversations into lasting brand trust and measurable pipeline growth.',
  priorExperience:
    'Customer Support Executive at Woodrock Infotech Pvt. Ltd. (Sep 2025 – Jan 2026) · 300+ daily inbound & outbound calls, Salesforce CRM & consultative cross-selling.',
  metrics: [
    { value: '2.1×', label: 'Closed Won Conversion Lift' },
    { value: '300+', label: 'Daily Customer Conversations' },
    { value: '4,050+', label: 'BI Data Rows Analyzed' },
    { value: '~70%', label: 'Faster AI Reporting' },
  ],
  bio: [
    'Zoya Naushad is the Co-Founder & Head of Marketing at A&I Consultancy, leading client growth, market research, social media lead generation, outbound sales advisory, and CRM pipeline operations since early 2026.',
    'Combining frontline customer empathy from handling 300+ daily conversations with data-backed Excel KPI dashboards, Tally reconciliation trackers, and pain-first sales playbooks, she bridges client acquisition with smooth onboarding and long-term retention.',
  ],
  corePillars: [
    {
      index: '01',
      title: 'Sales Advisory & Closing Calls',
      description:
        'Direct cold calling, pain-first discovery pitching (Script B lifted Closed Won conversion 2.1× from ~6% to ~13%), and 100-point Call QA.',
    },
    {
      index: '02',
      title: 'Marketing & Social Lead Gen',
      description:
        'B2B & SMB campaign execution, market research, brand positioning, and social media lead generation funnels.',
    },
    {
      index: '03',
      title: 'Customer Experience & CRM',
      description:
        'High-CSAT consultative cross-selling, Salesforce & CRM lifecycle tracking, SLA escalation, and seamless client onboarding.',
    },
    {
      index: '04',
      title: 'BI Dashboards & AI Presentations',
      description:
        'Excel Pivot Table KPI trackers, 100% SUMIFS Tally invoice aging models, and interactive executive 3D insight decks.',
    },
  ],
  certifications: [
    'Google AI & Digital Marketing Course (Ongoing)',
    'Prompt Engineering & Generative AI Tools',
    'Social Media Marketing & Lead Generation',
    'Visual Design & Business Presentation Styling',
  ],
};

// Live interactive work & BI deliverables matching Zoya Naushad's portfolio under A&I Consultancy's Marketing & Growth Practice
export const COFOUNDER_WORK_HIGHLIGHTS: CofounderDeliverable[] = [
  {
    id: 'zoya-sales-crm-playbook',
    index: '01',
    tag: 'Sales & CRM Funnel · 1,050+ Leads',
    metric: '2.1×',
    metricLabel: 'Closed Won conversion lift (~6% → ~13%)',
    title: 'Outbound Sales, CRM & Call QA Playbook',
    summary:
      'Tested pain-first Script B against feature-first pitches across 1,050+ prospects at A&I Consultancy, paired with a weighted CRM pipeline and 100-point Call QA scorecard.',
    highlights: [
      'Doubled Closed Won conversion via pain-first discovery',
      '100-point QA rubric evaluated across 120 sales calls',
      'AI call summary prompts & live CRM dashboard',
    ],
    liveUrl:
      'https://zoyanaushad27-sme.github.io/zoya-naushad-portfolio/03-outbound-sales-crm-playbook/deliverables/CRM_Pipeline_Dashboard.html',
    ctaLabel: 'Open CRM Dashboard',
  },
  {
    id: 'zoya-support-sla-bi',
    index: '02',
    tag: 'Support & SLA BI · 1,800+ Tickets',
    metric: '+45%',
    metricLabel: 'Monday ticket surge & SLA bottlenecks pinpointed',
    title: 'Customer Support & SLA Analytics Dashboard',
    summary:
      'Analyzed 20 months of omnichannel support tickets across Inbound, Outbound, Email, and Chat using Pivot Tables, VLOOKUP, AVERAGEIFS, and an Agent Leaderboard.',
    highlights: [
      'Identified +45% Monday surge windows for staffing balance',
      'Omnichannel SLA compliance tracking & escalation SOP',
      'Interactive HTML BI view + Excel Master workbook',
    ],
    liveUrl:
      'https://zoyanaushad27-sme.github.io/zoya-naushad-portfolio/01-customer-support-sla-dashboard/deliverables/Customer_Ops_SLA_Dashboard.html',
    ctaLabel: 'Open SLA Dashboard',
  },
  {
    id: 'zoya-invoice-tally-bi',
    index: '03',
    tag: 'Tally & Billing BI · 1,200+ Invoices',
    metric: '100%',
    metricLabel: 'SUMIFS reconciliation accuracy & 0–60+ day aging',
    title: 'Customer Invoice & Tally Reconciliation Tracker',
    summary:
      'Organized 1,200+ invoices and bank settlements using SUMIFS and COUNTIF to eliminate split-payment blindspots, flag duplicate UTRs, and automate aging buckets.',
    highlights: [
      'Zero split-payment blindspots across bank settlements',
      'Automated 0–60+ day receivable aging & UTR checks',
      'Ready-to-deploy finance SOP for SMB clients',
    ],
    liveUrl:
      'https://zoyanaushad27-sme.github.io/zoya-naushad-portfolio/02-customer-invoice-tally-tracker/deliverables/Billing_Reconciliation_Dashboard.html',
    ctaLabel: 'Open Billing Dashboard',
  },
  {
    id: 'zoya-ai-3d-deck',
    index: '04',
    tag: 'AI & Growth Strategy · 10-Slide 3D Deck',
    metric: '~70%',
    metricLabel: 'Reporting time saved via AI business workflows',
    title: 'AI Business Insights Interactive 3D Presentation',
    summary:
      'Executive 10-slide interactive 3D web deck illustrating how frontline customer support, consultative sales advisory, and AI automation unify for SMB growth.',
    highlights: [
      'Interactive browser-native 3D executive storytelling',
      'Demonstrates ~70% faster KPI & client reporting cycles',
      'Available as live 3D web deck, PDF & PPTX',
    ],
    liveUrl:
      'https://zoyanaushad27-sme.github.io/zoya-naushad-portfolio/04-ai-business-insights-presentation/deliverables/Zoya_Naushad_AI_Business_Insights_Presentation.html',
    ctaLabel: 'Launch 3D Deck',
  },
];

// Open roles & collaboration tracks for the Jobs / Careers tab
export const JOB_OPENINGS: JobOpening[] = [
  {
    id: 'role-fullstack-react',
    index: '01',
    title: 'Frontend / Full-Stack Developer (React & Node)',
    department: 'engineering',
    departmentLabel: 'Engineering & AI',
    type: 'Project-Based / Part-Time',
    location: 'Remote (India) or Kolkata Hybrid',
    compensation: 'Per-Project Milestone or Monthly Retainer',
    leadName: 'Ishteaque Ahmed Ishaqui',
    leadRole: 'Founder & Managing Director',
    summary:
      'Build fast, mobile-first React, TypeScript, and Node.js websites, student portfolios, and SMB web apps with clean responsive layouts.',
    responsibilities: [
      'Ship responsive React + Tailwind web apps optimized for Android screens',
      'Integrate WhatsApp workflows, forms, and lightweight backend APIs',
      'Collaborate directly with leadership on rapid 1–3 week delivery sprints',
    ],
    requirements: [
      'Solid hands-on experience with React, TypeScript, and Tailwind CSS',
      'Live GitHub projects or deployed portfolio links we can inspect',
      'Clear daily communication and on-time milestone ownership',
    ],
    whatsappTarget: '918617273074',
  },
  {
    id: 'role-marketing-leadgen',
    index: '02',
    title: 'Digital Marketing & Social Media Lead Gen Executive',
    department: 'marketing',
    departmentLabel: 'Marketing & Sales',
    type: 'Part-Time / Freelance / Growth Track',
    location: 'Remote or Kolkata',
    compensation: 'Base Stipend + Campaign Performance Bonus',
    leadName: 'Zoya Naushad',
    leadRole: 'Co-Founder & Head of Marketing',
    summary:
      'Work directly with our Head of Marketing to run social media lead generation, content reels/posts, local SEO, and B2B outreach campaigns.',
    responsibilities: [
      'Execute Instagram, LinkedIn, and WhatsApp lead-generation campaigns',
      'Assist with market research, competitor audits, and client content calendars',
      'Track weekly lead flow and conversion metrics in structured CRM sheets',
    ],
    requirements: [
      'Hands-on creativity in social media content, Canva/visual styling, or ads',
      'Strong written & spoken English/Hindi communication',
      'Curiosity for AI marketing tools and measurable ROI',
    ],
    whatsappTarget: '916291822645',
  },
  {
    id: 'role-outbound-sales',
    index: '03',
    title: 'Outbound Sales & Client Advisory Associate',
    department: 'marketing',
    departmentLabel: 'Marketing & Sales',
    type: 'Commission + Base / Flexible Hours',
    location: 'Remote or Kolkata',
    compensation: 'High Commission (15–25%) + Performance Bonus',
    leadName: 'Zoya Naushad',
    leadRole: 'Co-Founder & Head of Marketing',
    summary:
      'Pitch A&I Consultancy websites ($20 student portfolios to business apps) to colleges, local shops, startups, and global SMBs using our proven pain-first playbook.',
    responsibilities: [
      'Conduct friendly discovery outreach via phone, WhatsApp, and LinkedIn',
      'Follow our pain-first consultative script and log leads cleanly in CRM',
      'Coordinate client handoffs and personal Kolkata visits with the founders',
    ],
    requirements: [
      'Confident conversationalist who listens first and solves client pain points',
      'Prior tele-calling, B2B outreach, or campus ambassador experience is a plus',
      'Self-driven mindset with ethical, transparent follow-ups',
    ],
    whatsappTarget: '916291822645',
  },
  {
    id: 'role-uiux-3d-designer',
    index: '04',
    title: 'UI/UX & 3D Web Designer (Figma / Motion)',
    department: 'design',
    departmentLabel: 'Design & 3D',
    type: 'Freelance / Per-Project',
    location: 'Remote',
    compensation: 'Per-Project Payout (Milestone Split)',
    leadName: 'Ishteaque Ahmed Ishaqui',
    leadRole: 'Founder & Managing Director',
    summary:
      'Design clean mobile-first interfaces, brand visual kits, executive presentation decks, and interactive 3D/motion concepts for client builds.',
    responsibilities: [
      'Create crisp Figma wireframes and Android-first mobile UI prototypes',
      'Design cohesive typography, color systems, and client pitch decks',
      'Partner with developers so final live pages match design craft',
    ],
    requirements: [
      'Strong Figma portfolio showing clean, clutter-free web or mobile UI',
      'Eye for typography, spacing, and dark/light theme accessibility',
      'Bonus: familiarity with Spline, Three.js, or motion prototyping',
    ],
    whatsappTarget: '918617273074',
  },
  {
    id: 'role-analytics-crm-intern',
    index: '05',
    title: 'Business Analytics, Excel & CRM Intern',
    department: 'internship',
    departmentLabel: 'Internship',
    type: 'Internship (2–3 Months · Certificate + Stipend)',
    location: 'Remote or Kolkata',
    compensation: 'Performance Stipend + Live Portfolio Case Studies',
    leadName: 'Zoya Naushad',
    leadRole: 'Co-Founder & Head of Marketing',
    summary:
      'Ideal for B.Com / BBA / MBA / college students wanting real experience building Excel KPI dashboards, Tally trackers, and CRM funnel reports.',
    responsibilities: [
      'Clean and analyze client operations, invoice, and lead datasets in Excel',
      'Build Pivot Table dashboards, SUMIFS reconciliations, and weekly reports',
      'Support client onboarding documentation and QA scorecards',
    ],
    requirements: [
      'Working comfort with Microsoft Excel / Google Sheets (Pivot, VLOOKUP/SUMIFS)',
      'Detail-oriented student or fresher eager to ship real client work',
      'Available 12–20 hours/week with reliable WhatsApp/Meet check-ins',
    ],
    whatsappTarget: '916291822645',
  },
  {
    id: 'role-ai-automation-intern',
    index: '06',
    title: 'AI & Automation Engineering Intern',
    department: 'internship',
    departmentLabel: 'Internship',
    type: 'Internship (2–3 Months · Project Bonus)',
    location: 'Remote',
    compensation: 'Project Stipend + Direct Founder Mentorship',
    leadName: 'Ishteaque Ahmed Ishaqui',
    leadRole: 'Founder & Managing Director',
    summary:
      'Help build WhatsApp chatbots, LLM document summarizers, Python automation scripts, and AI-assisted client dashboards.',
    responsibilities: [
      'Prototype practical AI agents, prompt pipelines, and workflow automations',
      'Connect APIs and webhooks to eliminate repetitive manual client tasks',
      'Document workflows clearly for client training and handoff',
    ],
    requirements: [
      'Basic proficiency in Python or JavaScript/TypeScript and REST APIs',
      'Genuine curiosity for applied Generative AI and automation tools',
      'Portfolio repo or small working demo script',
    ],
    whatsappTarget: '918617273074',
  },
];

export const COMPANY_FAQS: FaqItem[] = [
  {
    id: 'faq-coupon',
    question: 'How does the FIRST100 (60% OFF) coupon and $20 Student Portfolio work?',
    answer:
      'Use code FIRST100 on the Services & Pricing page (or unlock it in our 3D Studio Game) to take a flat 60% off our regular rates—bringing our Student & Job-Seeker Portfolio Website from $50 down to $20 (₹1,700) and Business Websites down to $80 (₹6,800).',
  },
  {
    id: 'faq-bid',
    question: 'Can I make my own price offer for a service?',
    answer:
      'Yes! Open the "Make an Offer" tab on our Services page, choose the service you need, and enter your budget. You get an instant feasibility check and can send your offer straight to us on WhatsApp.',
  },
  {
    id: 'faq-visit',
    question: 'Do you have a physical office to visit, or do you come to the client location?',
    answer:
      'We operate digitally with no walk-in office overhead (which keeps our pricing 60% lower than agencies). However, personal face-to-face visits are available directly at your home, shop, or office across Kolkata & surrounding areas—plus instant WhatsApp Video and Zoom calls worldwide.',
  },
  {
    id: 'faq-support',
    question: 'How fast can I connect and start my project?',
    answer:
      'Tap any WhatsApp button to chat directly with our team at +91 8617 273 074. Student portfolios launch in 3–5 days, business websites in 1–3 weeks, and custom apps/automation in 3–6 weeks.',
  },
];

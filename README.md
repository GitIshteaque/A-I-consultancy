<div align="center">

![A&I Consultancy Animated Banner](./docs/banner.svg)

<br />

[![Live Production](https://img.shields.io/badge/Live%20Site-a--i--consultancy--dvb6.vercel.app-10B981?style=for-the-badge&logo=vercel&logoColor=white)](https://a-i-consultancy-dvb6.vercel.app)
[![React 19](https://img.shields.io/badge/React-19-1D4ED8?style=for-the-badge&logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite 8](https://img.shields.io/badge/Vite-8.4-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev)
[![Three.js](https://img.shields.io/badge/Three.js-3D%20Studio-0B1220?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)

</div>

---

## Overview

**A&I Consultancy** is a client-first technology, automation, and business growth consultancy based in Kolkata (with on-site client visits and global remote delivery). This repository powers the official web platform, featuring an interactive walkable **3D Studio Plaza**, transparent **USD/INR pricing with live bid evaluation**, **Co-Founder BI & CRM dashboards**, and **5 interactive live project demos** (including a simplified automated **HRMS** dashboard) that prospects can test directly in the browser.

- **Production URL:** https://a-i-consultancy-dvb6.vercel.app
- **Repository:** https://github.com/GitIshteaque/A-I-consultancy

---

## Key Capabilities

- **Interactive 3D Studio Plaza (`ConsultancyScene3D`):** WebGL Three.js walkable studio with 6 labeled endpoints, guided tour mode, audio toggle, and an interactive mini-game that unlocks the `FIRST100` (60% OFF) launch coupon.
- **Dual-Currency Pricing & Bid Evaluator (`ServicesPage`):** Instant `USD` ↔ `INR` switching, coupon engine (`FIRST100`), package comparison modal, and a real-time custom price-offer feasibility evaluator (`evaluateClientBid`).
- **5 Built-In Interactive Project Demos (`ProjectLiveDemoModal`):** Prospects can launch and interact with every flagship solution directly inside the app without external accounts.
- **Work & Live BI Showcase (`WorkLabPage`):** Filterable solution blueprints, live Marketing/CRM/Tally BI links led by Co-Founder Zoya Naushad, and client reviews.
- **Direct WhatsApp & Quote Dispatch (`ContactPage`):** Pre-filled service/budget routing with instant WhatsApp inquiry generation.

---

## System Architecture

```mermaid
flowchart TD
    Entry["index.html → src/main.tsx"] --> App["src/App.tsx\n(Hash Routing, Theme, Currency, Coupon & Modal State)"]

    App --> Nav["Navbar & MobileBottomNav"]
    App --> Pages["Page Views"]
    App --> Modals["PopupHub & ProjectLiveDemoModal"]
    App --> Footer["Footer"]

    subgraph Pages["Core Pages (src/pages/)"]
        Home["HomePage\n(Hero + 3D Studio + Highlights)"]
        Services["ServicesPage\n(USD/INR Pricing + Bid Evaluator)"]
        Work["WorkLabPage\n(5 Projects + Live BI + Reviews)"]
        About["AboutPage\n(Founder & Co-Founder Profiles)"]
        Jobs["JobsPage\n(Open Roles & Internships)"]
        Contact["ContactPage\n(Quote Form + WhatsApp Dispatch)"]
    end

    subgraph Interactive["3D & Live Demos (src/components/)"]
        Scene3D["ConsultancyScene3D\n(Three.js WebGL Plaza & Tour)"]
        Demos["ProjectLiveDemoModal\n(5 Interactive Solution Apps)"]
    end

    subgraph Data["Single Source of Truth (src/data/)"]
        DataFile["consultancyData.ts\n(Services, Packages, Projects, BI, Team, FAQs)"]
    end

    Home --> Scene3D
    Work --> Scene3D
    Work --> Demos
    Modals --> Demos
    Pages --> DataFile
    Interactive --> DataFile
```

---

## Directory Structure

```text
A-I-consultancy/
├── docs/
│   └── banner.svg                        # Animated SVG hero banner for GitHub README
├── src/
│   ├── assets/images/                    # Local optimized portraits & architectural media
│   ├── components/
│   │   ├── modals/
│   │   │   └── PopupHub.tsx              # Unified modal system (service, project, bio, finder, quote)
│   │   ├── projects/
│   │   │   └── ProjectLiveDemoModal.tsx  # 5 interactive live project demos (incl. HRMS)
│   │   ├── three/
│   │   │   └── ConsultancyScene3D.tsx    # Three.js walkable 3D studio plaza & mini-game
│   │   ├── Footer.tsx                    # Site footer, founder links & quick quote trigger
│   │   ├── MobileBottomNav.tsx           # Mobile sticky bottom navigation bar
│   │   ├── Navbar.tsx                    # Top navigation, light/dark toggle & Get Quote CTA
│   │   └── ResilientImage.tsx            # Image wrapper with graceful fallback state
│   ├── data/
│   │   └── consultancyData.ts            # Typed catalog: services, pricing, projects, team, FAQs
│   ├── pages/
│   │   ├── HomePage.tsx                  # Landing hero, launch pricing card & 3D studio
│   │   ├── ServicesPage.tsx              # Service catalog, currency converter & bid evaluator
│   │   ├── WorkLabPage.tsx               # 3-tab showcase: Projects (5), Live BI (4), Reviews (4)
│   │   ├── AboutPage.tsx                 # Leadership profiles & operating model
│   │   ├── JobsPage.tsx                  # Careers, internships & application modal
│   │   └── ContactPage.tsx               # Structured quote request & WhatsApp dispatch
│   ├── App.tsx                           # Root state, hash routing (#home..#contact) & animations
│   ├── index.css                         # Tailwind v4 setup, theme tokens & architectural grid
│   └── main.tsx                          # React 19 mount entry point
├── index.html                            # Document shell, fonts & FOUC-free dark mode script
├── metadata.json                         # Application metadata
├── package.json                          # Dependencies & scripts
├── tsconfig.json                         # TypeScript configuration
├── vercel.json                           # Vercel Vite build & SPA rewrite rules
└── vite.config.ts                        # Vite 8 + React + Tailwind v4 configuration
```

---

## 5 Live Interactive Project Demos

All five flagship projects can be launched directly from **Projects (`#work`)** via **Open Live Demo**:

| # | Project | Category | Interactive Capabilities Inside Demo |
| :- | :--- | :--- | :--- |
| **01** | **Manufacturing Progress & Automation** | `Automation` | Live OEE % & line progress bars, `+ Log 25 Units` batch intake, exception toggle, and automated floor event feed. |
| **02** | **E-Commerce Platform Development** | `Software` | Category-filtered catalog, live cart quantity controls, simulated 2-step UPI checkout, and automated WhatsApp confirmation preview. |
| **03** | **Digital Marketing Transformation** | `Marketing` | Channel switcher (`Google Ads`, `Meta Ads`, `Local SEO`) and interactive monthly budget slider calculating projected leads & CPL. |
| **04** | **Business Process Optimization** | `Consulting` | Dispatch & vendor invoice queue with one-click **Run Automated Reconciliation** and variance approval controls. |
| **05** | **Human Resource Management Software** | `Software` | **Simplified Automated HRMS Dashboard**: live attendance % KPIs, department directory & status toggle, 1-click **Leave Approvals**, and **Automated Payroll** preview. |

---

## Local Development

### Prerequisites
- **Node.js** `18+` (recommended `20+` or `22+`)
- **npm** (uses `.npmrc` with `legacy-peer-deps=true` for clean peer resolution with Vite 8)

### Setup & Run

```bash
# 1. Clone the repository
git clone https://github.com/GitIshteaque/A-I-consultancy.git
cd A-I-consultancy

# 2. Install dependencies
npm install

# 3. Start the local Vite development server (port 3000)
npm run dev
```

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts Vite dev server on `http://localhost:3000` |
| `npm run lint` | Runs strict TypeScript type-checking (`tsc --noEmit`) |
| `npm run build` | Builds optimized production bundle into `dist/` |
| `npm run preview` | Previews the production `dist/` build locally |

---

## Deployment (Vercel)

The repository is pre-configured for zero-config **Vercel** deployment via [`vercel.json`](./vercel.json) and [`.npmrc`](./.npmrc):

```json
{
  "framework": "vite",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "rewrites": [
    {
      "source": "/((?!src/assets/|assets/|favicon).*)",
      "destination": "/index.html"
    }
  ]
}
```

Pushing or merging to `main` automatically deploys to **https://a-i-consultancy-dvb6.vercel.app**.

---

## Leadership & Contact

- **Ishteaque Ahmed Ishaqui** — Founder & Managing Director (`Web & App Engineering · AI Automation · Digital Strategy`)
  - Portfolio: https://iai-zeta.vercel.app/
  - Email: `ishteaqueofficial@gmail.com` · Phone / WhatsApp: `+91 8617 273 074`
- **Zoya Naushad** — Co-Founder & Head of Marketing (`Outbound Sales · Digital Marketing · CRM & BI Analytics`)
  - Portfolio: https://zoyanaushad27-sme.github.io/zoya-naushad-portfolio/

# Cynbit Technologies — Enterprise Platform 2.0 & AI Workspace Upgrade

> **Full Stack Developer Intern Technical Assessment**  
> **Candidate:** Tamiri Sai Vaibhav | **Institution:** Raghu Engineering College, Visakhapatnam  
> **Application Reference Code:** `cmwubpppx001107l9g90prbqu` | **Assessment Date:** November 2026

[![React](https://img.shields.io/badge/React-18.3-056368?style=flat-square&logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.0-056368?style=flat-square&logo=vite)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-056368?style=flat-square&logo=tailwindcss)](https://tailwindcss.com/)
[![Gemini AI](https://img.shields.io/badge/Gemini_AI-Integrated-056368?style=flat-square&logo=google)](https://ai.google.dev/)
[![Netlify](https://img.shields.io/badge/Deployed-Netlify-056368?style=flat-square&logo=netlify)](https://www.netlify.com/)

---

## Executive Summary

An end-to-end UX, architectural, and functional re-engineering of **Cynbit Technologies'** digital platform—preserving the brand's signature **Mint-Light (`#056368`)** visual identity while upgrading static marketing sections into an interactive **Enterprise SaaS Showcase, Developer Playground, BitElevate Cohort Portal, and 10-Tool AI Studio**.

| Assessment Deliverable | Artifact | Status |
| :--- | :--- | :--- |
| **1. Source Code Repository** | Clean, modular Git history with environment isolation | Ready |
| **2. Live Working Prototype** | Production SPA deployed on Netlify with edge routing | Ready |
| **3. Technical Report** | Detailed architectural rationale in [`TECHNICAL_REPORT.md`](./TECHNICAL_REPORT.md) | Included |

---

## Core Architectural & Feature Upgrades (14 Modules)

### 1. Core UX Fixes & Power-User Navigation
- **Unified Modal State Engine:** Eliminated stacked/overlapping Blog reader overlays for clean single-modal rendering.
- **Global Command Palette (`Cmd/Ctrl + K`):** Instant fuzzy-search navigation across all 7 platform views (`Home`, `Services`, `Product Suite`, `Case Studies`, `BitElevate`, `AI Tools`, `Cynbit AI Studio`) and developer utilities.
- **Keyboard Accessibility (`Esc` & `~`):** Universal `Escape` dismissal for modals/drawers and tilde (`~`) shortcut for the embedded CLI terminal.

### 2. Data Visualization, Motion & Accessibility
- **60fps Hero Neural Constellation:** Interactive HTML5 `<canvas>` particle mesh with cursor repulsion and proximity vector connections.
- **Scroll-Triggered Metric Counters:** `IntersectionObserver` + `requestAnimationFrame` easing for key KPIs (`100+`, `1,000+`, `99.99%`, `50K+`, `98%`, `3x`, `20`).
- **Mouse-Tracking Aurora Spotlights:** Dynamic radial `--mx` / `--my` lighting across dark architectural cards.
- **Interactive Product Suite Telemetry:**
  - **TenantEase:** Monthly rent & invoice collection bar chart with hover tooltips up to `100% TARGET`.
  - **Revio AI:** Multi-location sentiment switcher (`Jaipur HQ 94%`, `Bengaluru 97%`, `Mumbai 92%`).
  - **Cynbit Studio:** 4-axis SVG architectural quality radar (`Latency`, `Security`, `Scalability`, `Maintainability`).
- **Tactile Web Audio Micro-Sounds & Reduced Motion Mode:** Zero-asset Web Audio API synthesizer feedback and accessibility motion toggle.

### 3. Complete Case Study Library, Syllabus & Executive Conversion Flows
- **11-Project Filterable Case Study Grid:** Includes *WizHealth, Pradya Healths, Wild Basil, Sofiasa, Econtentprep, Evento, Urban Wardrobe, Cloudy Tales, Marketing Addict, EliteVogue,* and *CarePlus & GlobalPay* with category filters (`ALL`, `SOFTWARE DEV`, `AI AUTOMATION`, `CLOUD & SAAS`) and **per-case interactive ROI Simulators**.
- **Draggable Before vs. After Architecture Slider:** Side-by-side comparison between Legacy Agency Baseline (`4.2s LCP`) and Cynbit 2.0 Architecture (`0.9s LCP • 99.99% SLA`).
- **Multi-Currency Switcher (`INR ₹` / `USD $` / `EUR €`):** Real-time pricing conversion across Engagement Models, Pod Size Comparators (`2–8 Engineers`), TenantEase ledgers, and BitElevate enrollment.
- **Built-In IST Discovery Call Scheduler & `.md` Executive Brief Exporter:** Interactive slot booking (`11:00 AM`, `03:00 PM`, `06:30 PM IST`) and downloadable `Cynbit-Executive-Brief.md` generator.

### 4. Enterprise Trust & Developer Playgrounds
- **Live Cloud Latency & Status Monitor:** Edge latency telemetry across `Jaipur HQ Core (12ms)`, `Mumbai Edge (18ms)`, `Singapore Mesh (34ms)`, and `Frankfurt EU (46ms)`.
- **Interactive REST API Playground:** Live request simulator for `/v1/revio/triage`, `/v1/tenantease/invoices`, and `/v1/studio/agents` with trace IDs and one-click cURL export.
- **Hidden Developer CLI (`CYNBIT ARCHITECT CLI`):** Supports interactive commands (`help`, `cynbit --stack`, `ping jaipur`, `bitelevate --tracks`, `team --founders`, `clear`).

### 5. BitElevate Campus, Mentor & Recruiter Suite
- **Interactive Sprint Checkout & Referral Engine:** UPI/Card payment flow with live `CYNBIT200` coupon validation (`₹1,499` → `₹1,299`) and a **60-Day Full Syllabus Modal**.
- **60-Day GitHub Commit Heatmap:** Visualizes daily engineering shipping cadence.
- **AI Mock Technical Interviewer:** Evaluates student architecture answers across Full-Stack, Python, and AI Systems tracks.
- **Verified Talent Showcase, University NOC Generator & Ambassador Calculator:** Instant downloadable `.txt` NOC letters and tiered referral stipend projections.

### 6. Cynbit AI Studio, Aria Copilot & 10-Tool AI Hub
- **Live SVG System Architecture Topology:** Dynamically updates active module count across `Edge CDN → API Gateway → Cynbit AI Core + Postgres/Redis → Telemetry`.
- **Voice + Bilingual Aria AI Copilot:** Web Speech API voice input and toggleable **Enterprise English / Hinglish** conversational modes.
- **10 Live AI Tools (with `.md` Export & Clipboard Copy):**
  - *Business & Founders (5):* PRD & Technical Spec Generator, RFP & Client Brief Analyzer, Technical SEO Optimizer, Workflow Automation Finder, Discovery Meeting Summarizer.
  - *Developers & BitElevate (5):* Resume & ATS Architecture Optimizer, PostgreSQL Schema Architect, Senior Mentor PR Reviewer, Stack-Trace Debugger, Regex/Cron/Zod Contract Generator.

---

## Local Setup & Installation

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env
# Add your VITE_GEMINI_API_KEY inside .env

# 3. Run development server
npm run dev
```

---

## Netlify Deployment

1. Push this repository to GitHub.
2. Log in to [app.netlify.com](https://app.netlify.com/) → **Add new project** → **Import an existing project** → select your repository.
3. Build settings are pre-configured via `netlify.toml` (`npm run build`, publish `dist`).
4. Add environment variable `VITE_GEMINI_API_KEY` in **Project configuration → Environment variables**, then click **Deploy site**.

---

## Author

**Tamiri Sai Vaibhav**  
B.Tech in Computer Science & Engineering — Raghu Engineering College, Visakhapatnam  
Email: `sai1304tamiri@gmail.com` | GitHub: [@saivaibhavtamiri1306](https://github.com/saivaibhavtamiri1306)

import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Search, Command, X, Sparkles, ArrowRight, ArrowUpRight, Check, CheckCircle2,
  Shield, ShieldCheck, Terminal, Cpu, Layers, Code2, Globe, Zap, Activity,
  BarChart3, TrendingUp, Users, Award, BookOpen, Calendar, Clock, Download,
  Copy, Share2, Bookmark, BookmarkCheck, Sun, Moon, Volume2, VolumeX,
  Eye, EyeOff, Mic, MicOff, Send, Play, ChevronRight, ChevronLeft, ChevronUp,
  ExternalLink, MapPin, Phone, Mail, Linkedin, Instagram, Facebook, Twitter,
  FileText, Database, GitBranch, Lock, Server, Sliders, Briefcase,
  GraduationCap, Building2, Stethoscope, Landmark, Truck, ShoppingBag,
  Wrench, Bug, FileCode, MessageSquare, Bot, RefreshCw, CreditCard, Smartphone, Tag
} from 'lucide-react';

// ============================================================================
// 1. AI ENGINE (WIRED TO VITE_GEMINI_API_KEY WITH DETERMINISTIC FALLBACKS)
// ============================================================================
const callCynbitAI = async (prompt, systemInstruction = '', fallbackBuilder = null) => {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY || '';
  if (apiKey) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: systemInstruction
              ? { parts: [{ text: systemInstruction }] }
              : undefined,
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
          }),
        }
      );
      if (response.ok) {
        const data = await response.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return text;
      }
    } catch (err) {
      console.warn('Gemini API fallback activated:', err);
    }
  }
  await new Promise((r) => setTimeout(r, 450));
  if (typeof fallbackBuilder === 'function') return fallbackBuilder(prompt);
  return `### Cynbit AI Architectural Output\n\n**Input Analyzed:** ${prompt.slice(0, 140)}...\n\n- **Architecture Recommendation:** Event-driven microservices on \`ap-south-1\` with PostgreSQL + Redis caching.\n- **Security Guardrails:** Zero-Trust RBAC, encrypted payloads, and DPDP-compliant audit logs.\n- **Estimated Efficiency Gain:** +64% reduction in manual operational latency.`;
};

// ============================================================================
// 2. STATIC DATA & DOMAIN MODELS
// ============================================================================
const CURRENCY_CONFIG = {
  INR: { symbol: '₹', rate: 1, label: 'INR ₹' },
  USD: { symbol: '$', rate: 0.012, label: 'USD $' },
  EUR: { symbol: '€', rate: 0.011, label: 'EUR €' },
};

const ALL_CASE_STUDIES = [
  { id: 'cs-1', title: 'WizHealth', category: 'AI AUTOMATION', client: 'WizHealth Diagnostics', metric: '72% Faster Triage', multiplier: 3.4, summary: 'Autonomous clinical intake copilot and HL7/FHIR diagnostic report routing across 45+ partner labs.', stack: ['React', 'Python FastAPI', 'Postgres', 'Redis'] },
  { id: 'cs-2', title: 'Pradya Healths', category: 'SOFTWARE DEV', client: 'Pradya Multi-Specialty', metric: '99.98% Uptime', multiplier: 2.8, summary: 'Unified patient scheduling, tele-consultation queue, and digital prescription ledger.', stack: ['Node.js', 'React', 'AWS ap-south-1'] },
  { id: 'cs-3', title: 'Wild Basil', category: 'CLOUD & SAAS', client: 'Wild Basil Hospitality', metric: '2.9x Order Velocity', multiplier: 2.9, summary: 'Multi-outlet cloud kitchen POS orchestration, real-time inventory sync, and margin analytics.', stack: ['TypeScript', 'Next.js', 'PostgreSQL'] },
  { id: 'cs-4', title: 'Sofiasa', category: 'SOFTWARE DEV', client: 'Sofiasa Commerce', metric: '0.8s Edge LCP', multiplier: 2.5, summary: 'Headless luxury furniture storefront with 3D room configurator and instant checkout.', stack: ['React', 'Tailwind', 'Edge CDN'] },
  { id: 'cs-5', title: 'Econtentprep', category: 'AI AUTOMATION', client: 'Econtentprep EdTech', metric: '10x Content Output', multiplier: 4.1, summary: 'LLM-assisted curriculum grading, adaptive question bank generation, and student telemetry.', stack: ['Python', 'Gemini API', 'Vector DB'] },
  { id: 'cs-6', title: 'Evento', category: 'CLOUD & SAAS', client: 'Evento Live Experiences', metric: '50K+ Concurrent Passes', multiplier: 3.1, summary: 'High-concurrency QR ticketing engine with offline gate validation and live settlement.', stack: ['Go', 'Redis', 'React'] },
  { id: 'cs-7', title: 'Urban Wardrobe', category: 'AI AUTOMATION', client: 'Urban Wardrobe D2C', metric: '+38% Repeat AOV', multiplier: 2.7, summary: 'AI visual style matcher, automated WhatsApp cart recovery, and returns predictor.', stack: ['Node.js', 'React', 'OpenAI/Gemini'] },
  { id: 'cs-8', title: 'Cloudy Tales', category: 'SOFTWARE DEV', client: 'Cloudy Tales Media', metric: '4.9★ App Rating', multiplier: 2.4, summary: 'Interactive bedtime audio-story platform with parental controls and offline caching.', stack: ['React Native', 'Node.js', 'S3'] },
  { id: 'cs-9', title: 'Marketing Addict', category: 'AI AUTOMATION', client: 'Marketing Addict Agency', metric: '65 hrs/wk Saved', multiplier: 3.6, summary: 'Multi-client ad attribution warehouse and automated weekly executive brief generator.', stack: ['Python', 'BigQuery', 'React'] },
  { id: 'cs-10', title: 'EliteVogue', category: 'CLOUD & SAAS', client: 'EliteVogue Couture', metric: '99.99% Peak SLA', multiplier: 3.0, summary: 'Global flash-sale inventory reservation engine with zero oversell guarantees.', stack: ['Kubernetes', 'Redis', 'React'] },
  { id: 'cs-11', title: 'CarePlus & GlobalPay', category: 'CLOUD & SAAS', client: 'CarePlus FinHealth', metric: '14ms API Latency', multiplier: 3.9, summary: 'Instant health-claim micro-disbursement rails with automated KYC & fraud scoring.', stack: ['Node.js', 'PostgreSQL', 'Zero-Trust'] },
];

const BLOG_POSTS = [
  {
    id: 'blog-1',
    title: 'Zero-Trust Multi-Tenant SaaS Architecture on AWS ap-south-1',
    tag: 'ARCHITECTURE',
    readTime: '6 min read',
    date: 'Nov 2026',
    excerpt: 'How Cynbit isolates tenant data using PostgreSQL Row-Level Security, Redis edge rate-limiting, and sub-20ms Mumbai routing.',
    body: [
      'Modern enterprise SaaS buyers demand strict data residency and deterministic latency. At Cynbit Technologies, our reference blueprint anchors primary state in Mumbai (ap-south-1) while pushing read-heavy static assets to global edge PoPs.',
      'By enforcing PostgreSQL Row-Level Security (RLS) policies tied directly to signed JWT tenant claims, every query is mathematically scoped at the database engine layer—eliminating cross-tenant leakage even if an application service layer experiences a bug.',
      'Combined with Redis sliding-window rate limiters and structured OpenTelemetry trace IDs, our production systems sustain 99.99% availability across HealthTech and FinTech workloads.'
    ]
  },
  {
    id: 'blog-2',
    title: 'Designing Deterministic AI Agents for Enterprise Operations',
    tag: 'AI ENGINEERING',
    readTime: '5 min read',
    date: 'Nov 2026',
    excerpt: 'Moving beyond fragile chat wrappers: schema-validated tool calling, human-in-the-loop guardrails, and audit trails.',
    body: [
      'Enterprise AI fails when stochastic text outputs directly mutate production state without validation. In Cynbit AI Studio and Revio AI, every agent workflow passes through a strict schema contract before execution.',
      'We pair low-latency Gemini models with deterministic fallback rules and confidence thresholds. Whenever sentiment triage or invoice reconciliation drops below a 92% confidence score, the task routes automatically to an operator queue.',
      'This hybrid architecture delivers 3x operational throughput while preserving complete auditability for ISO 9001:2015 and DPDP Act compliance.'
    ]
  },
  {
    id: 'blog-3',
    title: 'Inside BitElevate: How 60 Days of Production PRs Build Real Engineers',
    tag: 'BITELEVATE',
    readTime: '4 min read',
    date: 'Oct 2026',
    excerpt: 'Why tutorial-watching fails and how simulated Day-18 Redis war rooms prepare student developers for high-velocity teams.',
    body: [
      'Traditional internships often isolate students in sandbox toy apps. BitElevate flips the model: from Week 1, cohorts work inside branching Git repositories with automated CI checks, PR reviews, and schema migrations.',
      'During the Day-18 Production War Room, engineers diagnose simulated cache stampedes, slow SQL queries, and auth token expiry edge cases under mentor guidance.',
      'Graduates leave with verified commit heatmaps, QR-verifiable certificates, and production-grade architectural intuition.'
    ]
  },
  {
    id: 'blog-4',
    title: 'Sub-Second Core Web Vitals in Data-Heavy React Dashboards',
    tag: 'FRONTEND',
    readTime: '5 min read',
    date: 'Oct 2026',
    excerpt: 'Replacing bloated charting bundles with custom SVG telemetry, IntersectionObserver counters, and 60fps Canvas layers.',
    body: [
      'Third-party dashboard libraries frequently add 300KB+ of blocking JavaScript, degrading Largest Contentful Paint (LCP) on mobile networks.',
      'For Cynbit 2.0, we engineered lightweight inline SVG radar plots, custom bar charts, and hardware-accelerated HTML5 Canvas particles that run at 60fps while respecting prefers-reduced-motion.',
      'The result is a crisp 0.9s LCP score and instantaneous keyboard-first navigation via Cmd/Ctrl + K.'
    ]
  },
];

const BITELEVATE_SYLLABUS = [
  { week: 'Week 1–2', title: 'Repository Architecture & Git Workflows', topics: 'Monorepo setup, Conventional Commits, ESLint/Prettier CI gates, and Agile sprint ceremonies.' },
  { week: 'Week 3–4', title: 'Database Schemas, Auth & RBAC Security', topics: 'Normalized PostgreSQL DDL, composite indexing, JWT refresh rotation, and Row-Level Security.' },
  { week: 'Week 5–6', title: 'Redis Caching & Day-18 Production War Room', topics: 'Cache invalidation strategies, rate limiting, live incident triage, and latency profiling.' },
  { week: 'Week 7–8', title: 'AI Agent Integration & Capstone Certification', topics: 'Structured LLM pipelines, end-to-end deployment, mentor code audit, and QR-verified credentialing.' },
];

const INDUSTRY_BLUEPRINTS = {
  HealthTech: {
    icon: Stethoscope,
    compliance: ['HIPAA-Ready', 'DPDP Act India', 'HL7 / FHIR', 'ISO 9001:2015'],
    useCases: ['Autonomous patient intake & lab triage', 'Encrypted tele-health & e-prescription ledgers', 'Diagnostic turnaround SLA analytics'],
    stack: 'React • Node.js / FastAPI • PostgreSQL RLS • AWS ap-south-1',
    studies: ['WizHealth', 'Pradya Healths', 'CarePlus & GlobalPay'],
  },
  FinTech: {
    icon: Landmark,
    compliance: ['SOC2-Aligned', 'Zero-Trust IAM', 'PCI-DSS Guardrails', 'DPDP Act India'],
    useCases: ['Instant micro-claim & invoice settlement rails', 'Automated KYC & anomaly risk scoring', 'Multi-currency treasury & reconciliation ledgers'],
    stack: 'TypeScript • Go / Node.js • PostgreSQL • Redis Cluster',
    studies: ['CarePlus & GlobalPay', 'TenantEase Core'],
  },
  Logistics: {
    icon: Truck,
    compliance: ['99.99% Edge SLA', 'ISO 9001:2015', 'Geo-Fenced Telemetry'],
    useCases: ['Multi-hub fleet & inventory sync', 'Predictive dispatch routing & SLA alerts', 'Offline-first mobile scanner workflows'],
    stack: 'React • Node.js • Redis Streams • Kubernetes Mesh',
    studies: ['Evento', 'Wild Basil'],
  },
  EdTech: {
    icon: GraduationCap,
    compliance: ['DPDP Student Privacy', 'WCAG AA', '50K+ Concurrency'],
    useCases: ['AI curriculum & adaptive assessment engines', 'Live coding labs & automated PR grading', 'QR-verifiable academic credentialing'],
    stack: 'React • Python • Gemini AI • Vector Search',
    studies: ['Econtentprep', 'BitElevate Platform'],
  },
  'D2C Retail': {
    icon: ShoppingBag,
    compliance: ['Sub-1s Edge LCP', 'PCI-Compliant Checkout', 'DPDP Act India'],
    useCases: ['AI visual stylist & cart recovery copilots', 'Flash-sale zero-oversell inventory locks', 'Omnichannel loyalty & review sentiment triage'],
    stack: 'React • Tailwind • Edge CDN • Redis',
    studies: ['Urban Wardrobe', 'Sofiasa', 'EliteVogue'],
  },
};

const AI_HUB_TOOLS = [
  // 5 Business & Founders Tools (Section 13)
  {
    id: 'prd-gen',
    group: 'Business & Founders',
    title: 'AI PRD & Technical Spec Generator',
    desc: 'Turns a raw product idea into user stories, API routes, DB entities, MVP scope, and risk flags.',
    placeholder: 'e.g., Build a B2B multi-warehouse cold-chain monitoring SaaS with WhatsApp alerts...',
    system: 'You are a Principal Product Architect at Cynbit Technologies. Output a structured Markdown PRD with Executive Summary, User Stories, REST API Routes, PostgreSQL Entities, MVP Scope, and Risk Flags.',
  },
  {
    id: 'rfp-analyzer',
    group: 'Business & Founders',
    title: 'AI RFP & Client Brief Analyzer',
    desc: 'Extracts deliverables, hidden scope risks, execution phases, and clarifying questions from client briefs.',
    placeholder: 'Paste raw client RFP or project scope notes here...',
    system: 'You are a Solutions Director at Cynbit Technologies. Analyze the client brief and output: Core Deliverables, Hidden Scope Risks, 4-Phase Execution Plan, and 5 Clarifying Questions.',
  },
  {
    id: 'seo-growth',
    group: 'Business & Founders',
    title: 'AI Technical SEO & Growth Optimizer',
    desc: 'Generates meta tags, high-intent keyword clusters, JSON-LD schema guidance, and ad headlines.',
    placeholder: 'e.g., AI-powered property rent collection & tenant ledger SaaS for Indian commercial landlords...',
    system: 'You are a Growth & Technical SEO Architect. Provide Title/Meta tags, Keyword Clusters, JSON-LD Schema structure, and 4 high-converting B2B ad headlines.',
  },
  {
    id: 'workflow-auto',
    group: 'Business & Founders',
    title: 'AI Workflow Automation Finder',
    desc: 'Maps repetitive manual tasks into an autonomous agent blueprint with triggers, guardrails, and ROI.',
    placeholder: 'e.g., Our ops team spends 4 hours daily reading vendor PDF invoices and updating Tally/ERP...',
    system: 'You are an AI Automation Architect at Cynbit. Design an autonomous agent blueprint with Trigger, Extraction Pipeline, Human-in-the-Loop Guardrails, and Weekly Hours Saved.',
  },
  {
    id: 'meeting-sum',
    group: 'Business & Founders',
    title: 'AI Discovery Meeting Summarizer',
    desc: 'Transforms rough discovery call notes into executive bullets, action items, blockers, and follow-up email.',
    placeholder: 'Paste raw discovery call notes, stakeholder names, and timeline discussions...',
    system: 'You are an Enterprise Engagement Lead. Convert raw call notes into Executive Summary, Owner Action Items, Blockers, and a polished Client Follow-Up Email.',
  },
  // 5 Developers & BitElevate Tools (Section 14)
  {
    id: 'resume-ats',
    group: 'Developers & BitElevate',
    title: 'AI Resume & ATS Architecture Optimizer',
    desc: 'Scores engineering resumes against target roles, rewrites bullets for impact, and maps BitElevate labs.',
    placeholder: 'Paste your resume summary/projects and target role (e.g., Full Stack Developer Intern)...',
    system: 'You are a Senior Engineering Recruiter at Cynbit Technologies. Score the resume (/100), rewrite 3 bullets with strong engineering metrics, and recommend BitElevate labs.',
  },
  {
    id: 'pg-architect',
    group: 'Developers & BitElevate',
    title: 'AI PostgreSQL & Database Schema Architect',
    desc: 'Converts plain-English app descriptions into normalized CREATE TABLE DDL, indexes, and RLS policies.',
    placeholder: 'e.g., Multi-tenant clinic appointment system with doctors, patients, slots, and encrypted prescriptions...',
    system: 'You are a Staff Database Engineer. Generate normalized PostgreSQL CREATE TABLE DDL, composite indexes, and Row-Level Security (RLS) policies.',
  },
  {
    id: 'pr-reviewer',
    group: 'Developers & BitElevate',
    title: 'AI Senior Mentor PR Reviewer',
    desc: 'Reviews code diffs or functions for security/edge-case flaws, fixes, and Conventional Commit messages.',
    placeholder: 'Paste your React, Node.js, or Python code snippet for senior architectural review...',
    system: 'You are a Principal Engineer reviewing a PR. Identify security or edge-case issues, provide refactored code, and write a Conventional Commit message.',
  },
  {
    id: 'stack-debugger',
    group: 'Developers & BitElevate',
    title: 'AI Stack-Trace & Bug Debugger',
    desc: 'Diagnoses frontend, backend, or AI/Python error traces and provides root-cause fixes plus regression tests.',
    placeholder: 'Paste error stack trace (e.g., TypeError, CORS, JWT expired, Prisma connection pool timeout)...',
    system: 'You are a Staff Debugging Specialist. Explain the root cause clearly, provide the exact fix, and write a regression unit test.',
  },
  {
    id: 'regex-cron',
    group: 'Developers & BitElevate',
    title: 'AI Regex, Cron & API Contract Generator',
    desc: 'Generates tested Regex patterns, Cron schedules, and TypeScript/Zod validation schemas from specs.',
    placeholder: 'e.g., Validate Indian GSTIN, run every weekday at 9:30 AM IST, and generate Zod user payload schema...',
    system: 'You are a Backend Platform Engineer. Output tested Regex with explanation, exact Cron expression, and TypeScript + Zod validation schema.',
  },
];

const VERIFIED_TALENT = [
  { name: 'Arjun Sen', college: 'NIT Jaipur', role: 'Full-Stack & Distributed Systems', prs: 48, score: '98/100', badge: 'Top 1% Cohort' },
  { name: 'Simran Kaur', college: 'PEC Chandigarh', role: 'AI Agents & Python FastAPI', prs: 42, score: '96/100', badge: 'War Room MVP' },
  { name: 'Farhan Qureshi', college: 'VIT Vellore', role: 'Cloud DevOps & Kubernetes', prs: 39, score: '95/100', badge: 'Security Lead' },
  { name: 'Shruti Kulkarni', college: 'COEP Pune', role: 'React Performance & Design Systems', prs: 45, score: '97/100', badge: 'UI Architect' },
];

const SOCIAL_PROOF_EVENTS = [
  'PR #418 merged into bitelevate-core-api by @arjun-sen (CI Passed in 24s)',
  'New Cynbit AI Studio blueprint exported for HealthTech client in Bengaluru',
  'QR Certificate #BIT-2026-884 verified via Cynbit Trust Ledger',
  'TenantEase automated invoice batch settled ₹14.2L across 180 units',
  'Revio AI triaged 1,240 customer reviews with 97.4% sentiment accuracy',
];

// ============================================================================
// 3. ANIMATED METRIC COUNTER COMPONENT (SECTION 2)
// ============================================================================
const AnimatedMetric = ({ target, suffix = '', decimals = 0, label, reducedMotion }) => {
  const [display, setDisplay] = useState(reducedMotion ? target : 0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    if (reducedMotion) {
      setDisplay(target);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const duration = 1200;
          const startTime = performance.now();
          const tick = (now) => {
            const progress = Math.min((now - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplay(target * eased);
            if (progress < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.25 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [target, reducedMotion]);

  const formatted =
    decimals > 0
      ? display.toFixed(decimals)
      : Math.round(display).toLocaleString('en-US');

  return (
    <div ref={ref} className="text-center sm:text-left">
      <div className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#056368] dark:text-teal-300 font-mono">
        {formatted}
        {suffix}
      </div>
      <div className="text-xs sm:text-sm font-medium opacity-75 mt-1">{label}</div>
    </div>
  );
};

// ============================================================================
// 4. HERO NEURAL CONSTELLATION CANVAS (SECTION 11)
// ============================================================================
const NeuralConstellationCanvas = ({ darkMode, reducedMotion }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    const mouse = { x: -9999, y: -9999 };

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };
    window.addEventListener('mousemove', onMove);

    const count = 42;
    const nodes = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.55,
      vy: (Math.random() - 0.5) * 0.55,
      r: Math.random() * 2 + 1.5,
    }));

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const dotColor = darkMode ? 'rgba(45, 212, 191, 0.55)' : 'rgba(5, 99, 104, 0.35)';
      const lineBase = darkMode ? '45, 212, 191' : '5, 99, 104';

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const dxm = n.x - mouse.x;
        const dym = n.y - mouse.y;
        const distM = Math.hypot(dxm, dym);
        if (distM < 110 && distM > 0) {
          n.x += (dxm / distM) * 1.4;
          n.y += (dym / distM) * 1.4;
        }
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > canvas.width) n.vx *= -1;
        if (n.y < 0 || n.y > canvas.height) n.vy *= -1;

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = dotColor;
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const d = Math.hypot(n.x - m.x, n.y - m.y);
          if (d < 135) {
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = `rgba(${lineBase}, ${(1 - d / 135) * 0.22})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      animId = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
    };
  }, [darkMode, reducedMotion]);

  if (reducedMotion) return null;
  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none opacity-80"
    />
  );
};

// ============================================================================
// 5. MAIN CYNBIT PLATFORM COMPONENT
// ============================================================================
export default function CynbitApp() {
  // Navigation & Theme
  const [activePage, setActivePage] = useState('Home');
  const [darkMode, setDarkMode] = useState(false);
  const [currency, setCurrency] = useState('INR');
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Global Modals & Drawers
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');
  const [cliOpen, setCliOpen] = useState(false);
  const [cliHistory, setCliHistory] = useState([
    'CYNBIT ARCHITECT CLI v2.0.4 — Type `help` for available commands.',
  ]);
  const [cliInput, setCliInput] = useState('');
  const [trustModalOpen, setTrustModalOpen] = useState(false);
  const [syllabusModalOpen, setSyllabusModalOpen] = useState(false);
  const [shortlistOpen, setShortlistOpen] = useState(false);
  const [bookmarks, setBookmarks] = useState(['cs-1', 'blog-1']);
  const [callbackModalOpen, setCallbackModalOpen] = useState(false);
  const [callbackPhone, setCallbackPhone] = useState('');
  const [callbackConfirmed, setCallbackConfirmed] = useState(false);

  // Blog State (Single Clean Modal — Section 1 & Section 3)
  const [blogPage, setBlogPage] = useState(1);
  const [activeBlog, setActiveBlog] = useState(null);
  const [blogProgress, setBlogProgress] = useState(0);
  const [copiedBlogLink, setCopiedBlogLink] = useState(false);
  const blogScrollRef = useRef(null);

  // Case Studies State (Section 3 & Section 12)
  const [caseFilter, setCaseFilter] = useState('ALL');
  const [activeCaseStudy, setActiveCaseStudy] = useState(null);
  const [roiMonthlyOps, setRoiMonthlyOps] = useState(250000);

  // Product Suite Charts State (Section 2)
  const [hoveredBar, setHoveredBar] = useState(null);
  const [revioBranch, setRevioBranch] = useState('Jaipur HQ');

  // Before vs After Slider (Section 4)
  const [sliderPos, setSliderPos] = useState(52);

  // Industry Blueprint & Engagement Pod Comparator (Section 9)
  const [activeIndustry, setActiveIndustry] = useState('HealthTech');
  const [podSize, setPodSize] = useState(4);

  // Discovery Call Scheduler & Executive Brief (Section 8)
  const [callDate, setCallDate] = useState('2026-11-28');
  const [callSlot, setCallSlot] = useState('11:00 AM IST');
  const [callName, setCallName] = useState('');
  const [callBooked, setCallBooked] = useState(false);
  const [selectedOfferings, setSelectedOfferings] = useState([
    'AI Automation & Agents',
    'Custom SaaS Engineering',
    'Cynbit Studio',
  ]);

  // Website & AI Readiness Grader (Section 12)
  const [graderUrl, setGraderUrl] = useState('');
  const [graderResult, setGraderResult] = useState(null);

  // BitElevate Checkout, Interview, NOC & Ambassador (Sections 4, 7, 10)
  const [paymentMethod, setPaymentMethod] = useState('UPI / GPay');
  const [referralCode, setReferralCode] = useState('');
  const [discountApplied, setDiscountApplied] = useState(false);
  const [enrolledSuccess, setEnrolledSuccess] = useState(false);
  const [interviewTrack, setInterviewTrack] = useState('Full-Stack');
  const [interviewAnswer, setInterviewAnswer] = useState('');
  const [interviewFeedback, setInterviewFeedback] = useState('');
  const [interviewLoading, setInterviewLoading] = useState(false);
  const [nocForm, setNocForm] = useState({
    name: '',
    university: '',
    roll: '',
    track: 'Full-Stack Engineering',
  });
  const [ambassadorRefs, setAmbassadorRefs] = useState(10);

  // Cynbit AI Studio & API Playground (Sections 5 & 6)
  const [studioModules, setStudioModules] = useState({
    edgeCdn: true,
    apiGateway: true,
    aiCore: true,
    postgresRedis: true,
    telemetry: true,
  });
  const [selectedEndpoint, setSelectedEndpoint] = useState('POST /v1/revio/triage');
  const [apiResponse, setApiResponse] = useState(null);
  const [copiedCurl, setCopiedCurl] = useState(false);

  // 10-Tool AI Hub (Sections 13 & 14)
  const [activeAiToolId, setActiveAiToolId] = useState('prd-gen');
  const [aiToolInput, setAiToolInput] = useState('');
  const [aiToolOutput, setAiToolOutput] = useState('');
  const [aiToolLoading, setAiToolLoading] = useState(false);
  const [copiedAiOut, setCopiedAiOut] = useState(false);

  // Aria AI Copilot (Sections 5 & 12)
  const [ariaOpen, setAriaOpen] = useState(false);
  const [ariaLang, setAriaLang] = useState('EN');
  const [ariaInput, setAriaInput] = useState('');
  const [ariaListening, setAriaListening] = useState(false);
  const [ariaLoading, setAriaLoading] = useState(false);
  const [ariaMessages, setAriaMessages] = useState([
    {
      role: 'assistant',
      text: 'Hello! I am Aria, your Cynbit Enterprise & BitElevate Architect Copilot. Ask me about our SaaS products, custom pods, or 60-day engineering cohorts.',
    },
  ]);

  // Ecosystem Ticker & Scroll Progress (Sections 2 & 7)
  const [tickerMuted, setTickerMuted] = useState(false);
  const [tickerIndex, setTickerIndex] = useState(0);
  const [scrollPct, setScrollPct] = useState(0);

  // ============================================================================
  // HELPERS: CURRENCY, WEB AUDIO SOUND, DOWNLOADS, AURORA POINTER
  // ============================================================================
  const formatPrice = (inrAmount) => {
    const cfg = CURRENCY_CONFIG[currency] || CURRENCY_CONFIG.INR;
    const val = inrAmount * cfg.rate;
    if (currency === 'INR') {
      return `${cfg.symbol}${Math.round(val).toLocaleString('en-IN')}`;
    }
    return `${cfg.symbol}${val.toLocaleString('en-US', {
      minimumFractionDigits: val < 100 ? 0 : 0,
      maximumFractionDigits: 0,
    })}`;
  };

  const playChime = (freq = 540) => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.14);
    } catch (_) {
      // Ignore audio autoplay blocks
    }
  };

  const handleAuroraMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  const downloadTextFile = (filename, content) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    playChime(680);
  };

  const toggleBookmark = (id) => {
    playChime(600);
    setBookmarks((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // ============================================================================
  // GLOBAL KEYBOARD SHORTCUTS (Cmd/Ctrl+K, Esc, ~) & SCROLL RING
  // ============================================================================
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setCmdOpen(false);
        setCliOpen(false);
        setActiveBlog(null);
        setActiveCaseStudy(null);
        setTrustModalOpen(false);
        setSyllabusModalOpen(false);
        setShortlistOpen(false);
        setCallbackModalOpen(false);
        setAriaOpen(false);
      } else if (
        e.key === '~' &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)
      ) {
        e.preventDefault();
        setCliOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      setScrollPct(max > 0 ? Math.min(100, Math.round((window.scrollY / max) * 100)) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (tickerMuted) return;
    const id = setInterval(() => {
      setTickerIndex((i) => (i + 1) % SOCIAL_PROOF_EVENTS.length);
    }, 4200);
    return () => clearInterval(id);
  }, [tickerMuted]);

  // ============================================================================
  // INTERACTIVE HANDLERS
  // ============================================================================
  const runCliCommand = (raw) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    if (cmd === 'clear') {
      setCliHistory([]);
      setCliInput('');
      return;
    }
    let out = `Unknown command: "${raw}". Type help for valid commands.`;
    if (cmd === 'help') {
      out =
        'Available commands: help | cynbit --stack | ping jaipur | bitelevate --tracks | team --founders | clear';
    } else if (cmd === 'cynbit --stack') {
      out =
        'Core Stack: React 18, TypeScript, Node.js, Python FastAPI, PostgreSQL (RLS), Redis, Kubernetes, Gemini AI.';
    } else if (cmd === 'ping jaipur') {
      out =
        'PING ap-south-1.jaipur-hq.cynbit.io (26.8012° N, 75.8195° E): 64 bytes time=11.8ms TTL=58 [OPERATIONAL]';
    } else if (cmd === 'bitelevate --tracks') {
      out =
        'Active 60-Day Tracks: [1] Full-Stack Product Engineering  [2] Python & Backend Systems  [3] Applied AI Agents';
    } else if (cmd === 'team --founders') {
      out =
        'Leadership: Mohak Saini (Co-Founder), Ashutosh Upadhyay (Co-Founder), Dhawan Nama (Co-Founder).';
    }
    setCliHistory((prev) => [...prev, `$ ${raw}`, out]);
    setCliInput('');
    playChime(520);
  };

  const handleApplyReferral = () => {
    if (referralCode.trim().toUpperCase() === 'CYNBIT200') {
      setDiscountApplied(true);
      playChime(740);
    } else {
      setDiscountApplied(false);
    }
  };

  const handleRunApiPlayground = () => {
    playChime(620);
    const traceId = `tr_${Math.random().toString(36).substring(2, 10)}`;
    const payloads = {
      'POST /v1/revio/triage': {
        status: 200,
        latency: '14ms',
        trace_id: traceId,
        region: 'ap-south-1',
        data: { branch: 'Jaipur HQ', sentiment: 'POSITIVE', score: 0.96, auto_escalate: false },
      },
      'GET /v1/tenantease/invoices': {
        status: 200,
        latency: '11ms',
        trace_id: traceId,
        region: 'ap-south-1',
        data: { active_leases: 412, collection_rate: '98.4%', pending_Settlement_inr: 185000 },
      },
      'POST /v1/studio/agents': {
        status: 201,
        latency: '19ms',
        trace_id: traceId,
        region: 'ap-south-1',
        data: { agent_id: 'agt_cynbit_09', guardrails: 'DPDP_STRICT', status: 'READY' },
      },
    };
    setApiResponse(payloads[selectedEndpoint]);
  };

  const handleCopyCurl = () => {
    const curl = `curl -X ${selectedEndpoint.split(' ')[0]} "https://api.cynbit.in${selectedEndpoint.split(' ')[1]}" -H "Authorization: Bearer $CYNBIT_API_KEY" -H "Content-Type: application/json"`;
    navigator.clipboard?.writeText(curl);
    setCopiedCurl(true);
    playChime(660);
    setTimeout(() => setCopiedCurl(false), 2000);
  };

  const handleRunGrader = (e) => {
    e.preventDefault();
    if (!graderUrl.trim()) return;
    playChime(640);
    const hash = graderUrl.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
    const score = 68 + (hash % 24);
    setGraderResult({
      url: graderUrl.trim(),
      score,
      recs: [
        'Deploy Edge CDN caching & route static assets to sub-1s LCP thresholds.',
        'Integrate a schema-validated AI Lead & Support Triage copilot to cut response time by 68%.',
        'Enforce DPDP Act consent telemetry & Zero-Trust API rate limiting on public endpoints.',
      ],
    });
  };

  const handleRunAiHubTool = async () => {
    if (!aiToolInput.trim()) return;
    const tool = AI_HUB_TOOLS.find((t) => t.id === activeAiToolId) || AI_HUB_TOOLS[0];
    setAiToolLoading(true);
    playChime(580);
    const res = await callCynbitAI(aiToolInput, tool.system, (inp) => {
      return `## ${tool.title} — Generated Blueprint\n\n**Analyzed Context:** ${inp}\n\n### 1. Architectural Breakdown\n- **Primary Objective:** Streamline execution with production-ready validation, observability, and modular API boundaries.\n- **Recommended Stack:** React 18, Node.js/FastAPI, PostgreSQL with composite indexes, and Redis caching.\n\n### 2. Actionable Output\n1. Enforce strict input validation (Zod / Pydantic) at the API gateway.\n2. Instrument OpenTelemetry trace IDs across critical user workflows.\n3. Automate CI/CD verification checks before production rollout.\n\n*Generated via Cynbit AI Tools Hub*`;
    });
    setAiToolOutput(res);
    setAiToolLoading(false);
    playChime(720);
  };

  const handleRunMockInterview = async () => {
    if (!interviewAnswer.trim()) return;
    setInterviewLoading(true);
    playChime(580);
    const res = await callCynbitAI(
      `Track: ${interviewTrack}. Candidate Answer: ${interviewAnswer}`,
      'You are a Senior BitElevate Technical Mentor. Score the candidate out of 100, highlight 2 strengths, and suggest 1 architectural improvement.',
      () =>
        `**Mentor Evaluation (${interviewTrack} Track) — Score: 88/100**\n\n- **Strengths:** Clear separation of concerns and solid awareness of latency/bottlenecks.\n- **Architectural Improvement:** Add idempotency keys and exponential backoff retries for downstream service resilience.\n- **Next Step:** Ready for Day-18 Production War Room simulation.`
    );
    setInterviewFeedback(res);
    setInterviewLoading(false);
    playChime(720);
  };

  const handleSendAria = async (customText = null) => {
    const text = (customText ?? ariaInput).trim();
    if (!text) return;
    setAriaMessages((prev) => [...prev, { role: 'user', text }]);
    setAriaInput('');
    setAriaLoading(true);
    playChime(560);

    const sys =
      ariaLang === 'Hinglish'
        ? 'You are Aria, Cynbit Technologies AI Copilot. Reply in natural, helpful Hinglish (mix of English & Hindi) about Cynbit SaaS products (TenantEase, Revio AI, Cynbit Studio), custom pods, and BitElevate.'
        : 'You are Aria, Cynbit Technologies Enterprise AI Copilot. Reply concisely in polished Enterprise English about Cynbit SaaS products, custom engineering pods, and BitElevate.';

    const reply = await callCynbitAI(text, sys, () =>
      ariaLang === 'Hinglish'
        ? 'Bilkul! Cynbit Technologies aapke business ke liye Custom SaaS, AI Automation Agents (Revio AI, TenantEase), aur 2–8 engineers ke Dedicated Pods build karta hai. Students ke liye hamara 60-day BitElevate sprint bhi available hai (code CYNBIT200 se ₹200 off milega)!'
        : 'Cynbit Technologies builds custom SaaS platforms, autonomous AI agents (Revio AI, TenantEase, Cynbit Studio), and dedicated 2–8 engineer pods on ap-south-1. For aspiring engineers, our 60-day BitElevate cohort offers live PR mentorship and QR-verified certification.'
    );

    setAriaMessages((prev) => [...prev, { role: 'assistant', text: reply }]);
    setAriaLoading(false);
    playChime(700);
  };

  const startVoiceInput = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setAriaInput('Tell me about Cynbit AI Studio and BitElevate');
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = ariaLang === 'Hinglish' ? 'en-IN' : 'en-US';
    setAriaListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setAriaInput(transcript);
      setAriaListening(false);
    };
    recognition.onerror = () => setAriaListening(false);
    recognition.onend = () => setAriaListening(false);
    recognition.start();
  };

  const filteredCases = useMemo(() => {
    if (caseFilter === 'ALL') return ALL_CASE_STUDIES;
    return ALL_CASE_STUDIES.filter((c) => c.category === caseFilter);
  }, [caseFilter]);

  const paginatedBlogs = useMemo(() => {
    const perPage = 2;
    const start = (blogPage - 1) * perPage;
    return BLOG_POSTS.slice(start, start + perPage);
  }, [blogPage]);

  const activeStudioCount = Object.values(studioModules).filter(Boolean).length;
  const finalSprintPriceInr = discountApplied ? 1299 : 1499;

  // Theme Surface Classes
  const bgMain = darkMode
    ? 'bg-[#04181a] text-slate-100'
    : 'bg-[#f4fbfb] text-slate-900';
  const cardSurface = darkMode
    ? 'bg-[#072427] border-teal-800/50 text-slate-100'
    : 'bg-white border-teal-900/10 text-slate-900';
  const subtleSurface = darkMode
    ? 'bg-[#092d31] border-teal-800/40'
    : 'bg-[#e9f6f6] border-teal-900/10';

  const navItems = [
    'Home',
    'Services',
    'Product Suite',
    'Case Studies',
    'BitElevate',
    'AI Tools (10)',
    'Cynbit AI Studio',
  ];

  // ============================================================================
  // RENDER
  // ============================================================================
  return (
    <div className={`min-h-screen transition-colors duration-300 ${bgMain} ${reducedMotion ? 'reduce-motion' : ''}`}>
      {/* TOP ECOSYSTEM SOCIAL PROOF TICKER (SECTION 7) */}
      {!tickerMuted && (
        <div className="bg-[#056368] text-white text-xs py-1.5 px-4 flex items-center justify-between">
          <div className="flex items-center gap-2 truncate">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
            <span className="font-mono uppercase tracking-wider text-teal-200 hidden sm:inline">
              LIVE TELEMETRY:
            </span>
            <span className="truncate font-medium">{SOCIAL_PROOF_EVENTS[tickerIndex]}</span>
          </div>
          <button
            onClick={() => setTickerMuted(true)}
            className="text-teal-200 hover:text-white text-[11px] font-mono ml-3 shrink-0 underline"
          >
            Mute
          </button>
        </div>
      )}

      {/* STICKY HEADER */}
      <header
        className={`sticky top-0 z-40 backdrop-blur-md border-b ${
          darkMode
            ? 'bg-[#04181a]/90 border-teal-800/50'
            : 'bg-white/90 border-teal-900/10'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Brand Logo */}
          <button
            onClick={() => {
              setActivePage('Home');
              playChime(520);
            }}
            className="flex items-center gap-2.5 text-left group shrink-0"
          >
            <div className="w-9 h-9 rounded-xl bg-[#056368] text-white flex items-center justify-center font-extrabold text-lg shadow-sm group-hover:scale-105 transition-transform">
              C
            </div>
            <div>
              <div className="font-extrabold tracking-tight text-base leading-none">
                CYNBIT <span className="text-[#056368] dark:text-teal-400">2.0</span>
              </div>
              <div className="text-[10px] font-mono opacity-65 tracking-widest uppercase">
                Technologies
              </div>
            </div>
          </button>

          {/* Primary Navigation */}
          <nav className="hidden xl:flex items-center gap-1">
            {navItems.map((item) => (
              <button
                key={item}
                onClick={() => {
                  setActivePage(item);
                  window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
                  playChime(520);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activePage === item
                    ? 'bg-[#056368] text-white shadow-sm'
                    : 'opacity-80 hover:opacity-100 hover:bg-[#056368]/10'
                }`}
              >
                {item}
              </button>
            ))}
          </nav>

          {/* Utility Controls: Currency, Theme, Sound, Motion, Shortlist, Cmd+K */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Multi-Currency Switcher (Section 5) */}
            <select
              aria-label="Currency"
              value={currency}
              onChange={(e) => {
                setCurrency(e.target.value);
                playChime(600);
              }}
              className={`text-xs font-mono font-semibold px-2 py-1.5 rounded-lg border outline-none cursor-pointer ${cardSurface}`}
            >
              <option value="INR">INR ₹</option>
              <option value="USD">USD $</option>
              <option value="EUR">EUR €</option>
            </select>

            {/* Light / Midnight-Teal Dark Mode Switcher (Section 4) */}
            <button
              onClick={() => {
                setDarkMode((d) => !d);
                playChime(580);
              }}
              title="Toggle Mint-Light / Midnight-Teal Dark Mode"
              className={`p-2 rounded-lg border ${cardSurface} hover:border-[#056368]`}
            >
              {darkMode ? <Sun className="w-4 h-4 text-teal-300" /> : <Moon className="w-4 h-4 text-[#056368]" />}
            </button>

            {/* Tactile Audio Toggle (Section 11) */}
            <button
              onClick={() => setSoundEnabled((s) => !s)}
              title="Toggle Tactile Micro-Sounds"
              className={`p-2 rounded-lg border hidden sm:flex ${cardSurface} hover:border-[#056368]`}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-[#056368] dark:text-teal-300" /> : <VolumeX className="w-4 h-4 opacity-50" />}
            </button>

            {/* Reduced Motion Toggle (Section 11) */}
            <button
              onClick={() => setReducedMotion((m) => !m)}
              title="Toggle Reduced Motion Accessibility"
              className={`p-2 rounded-lg border hidden md:flex ${cardSurface} hover:border-[#056368]`}
            >
              {reducedMotion ? <EyeOff className="w-4 h-4 text-amber-500" /> : <Eye className="w-4 h-4 opacity-70" />}
            </button>

            {/* Saved Shortlist Drawer Trigger (Section 12) */}
            <button
              onClick={() => setShortlistOpen(true)}
              title="Saved Bookmarks & Shortlist"
              className={`relative p-2 rounded-lg border ${cardSurface} hover:border-[#056368]`}
            >
              <Bookmark className="w-4 h-4 text-[#056368] dark:text-teal-300" />
              {bookmarks.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#056368] text-white text-[10px] font-bold flex items-center justify-center">
                  {bookmarks.length}
                </span>
              )}
            </button>

            {/* Cmd/Ctrl + K Command Palette Button (Section 1) */}
            <button
              onClick={() => setCmdOpen(true)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-mono ${cardSurface} hover:border-[#056368]`}
            >
              <Command className="w-3.5 h-3.5 text-[#056368] dark:text-teal-300" />
              <span className="hidden sm:inline">Ctrl+K</span>
            </button>
          </div>
        </div>

        {/* Mobile/Tablet Horizontal Nav */}
        <div className="xl:hidden flex items-center gap-1.5 overflow-x-auto px-4 py-2 border-t border-teal-900/10">
          {navItems.map((item) => (
            <button
              key={item}
              onClick={() => setActivePage(item)}
              className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                activePage === item
                  ? 'bg-[#056368] text-white'
                  : 'bg-[#056368]/10 text-[#056368] dark:text-teal-200'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </header>

      {/* ====================================================================== */}
      {/* PAGE ROUTER                                                            */}
      {/* ====================================================================== */}
      <main>
        {/* ------------------------------------------------------------------ */}
        {/* 1. HOME VIEW                                                       */}
        {/* ------------------------------------------------------------------ */}
        {activePage === 'Home' && (
          <div>
            {/* HERO WITH 60FPS NEURAL CONSTELLATION CANVAS */}
            <section className="relative overflow-hidden py-16 sm:py-24 px-4 sm:px-6 border-b border-teal-900/10">
              <NeuralConstellationCanvas darkMode={darkMode} reducedMotion={reducedMotion} />
              <div className="relative z-10 max-w-7xl mx-auto">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#056368]/10 border border-[#056368]/25 text-[#056368] dark:text-teal-300 text-xs font-mono font-semibold mb-6">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>CYNBIT 2.0 ENTERPRISE ARCHITECTURE • AP-SOUTH-1 READY</span>
                </div>

                <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight max-w-4xl leading-[1.08]">
                  Engineering Autonomous{' '}
                  <span className="text-[#056368] dark:text-teal-400">
                    AI Systems & Enterprise SaaS
                  </span>{' '}
                  at Velocity.
                </h1>
                <p className="mt-5 text-base sm:text-lg opacity-80 max-w-2xl leading-relaxed">
                  From high-concurrency cloud platforms like TenantEase and Revio AI to dedicated engineering pods and BitElevate talent cohorts—Cynbit ships resilient software built for scale.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => setActivePage('Cynbit AI Studio')}
                    className="px-6 py-3 rounded-xl bg-[#056368] hover:bg-[#044e52] text-white font-semibold text-sm flex items-center gap-2 shadow-lg shadow-teal-900/20 transition-all"
                  >
                    Launch Cynbit AI Studio <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setActivePage('Product Suite')}
                    className={`px-6 py-3 rounded-xl border font-semibold text-sm flex items-center gap-2 ${cardSurface} hover:border-[#056368]`}
                  >
                    Explore Product Suite <BarChart3 className="w-4 h-4 text-[#056368] dark:text-teal-300" />
                  </button>
                  <button
                    onClick={() => setTrustModalOpen(true)}
                    className="px-4 py-3 rounded-xl text-xs font-mono font-semibold text-[#056368] dark:text-teal-300 hover:underline flex items-center gap-1.5"
                  >
                    <ShieldCheck className="w-4 h-4" /> ISO 9001 & DPDP Trust Center
                  </button>
                </div>

                {/* SCROLL-TRIGGERED ANIMATED METRIC COUNTERS (SECTION 2) */}
                <div className={`mt-14 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-6 p-6 rounded-2xl border ${cardSurface}`}>
                  <AnimatedMetric target={100} suffix="+" label="Systems Shipped" reducedMotion={reducedMotion} />
                  <AnimatedMetric target={1000} suffix="+" label="Active Tenants" reducedMotion={reducedMotion} />
                  <AnimatedMetric target={99.99} suffix="%" decimals={2} label="Core Uptime SLA" reducedMotion={reducedMotion} />
                  <AnimatedMetric target={50} suffix="K+" label="Daily AI Events" reducedMotion={reducedMotion} />
                  <AnimatedMetric target={98} suffix="%" label="Client Retention" reducedMotion={reducedMotion} />
                  <AnimatedMetric target={3} suffix="x" label="Delivery Velocity" reducedMotion={reducedMotion} />
                  <AnimatedMetric target={20} suffix="ms" label="India Edge Latency" reducedMotion={reducedMotion} />
                </div>
              </div>
            </section>

            {/* DRAGGABLE "BEFORE VS. AFTER" COMPARISON SLIDER (SECTION 4) */}
            <section className="py-16 px-4 sm:px-6 max-w-7xl mx-auto">
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
                <div>
                  <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#056368] dark:text-teal-400">
                    ARCHITECTURAL BENCHMARK
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">
                    Legacy Agency Baseline vs. Cynbit 2.0 Architecture
                  </h2>
                </div>
                <div className="text-xs font-mono opacity-75">
                  Drag slider to compare telemetry ({sliderPos}% Cynbit 2.0)
                </div>
              </div>

              <div className={`relative rounded-2xl border overflow-hidden select-none ${cardSurface}`}>
                <div className="grid md:grid-cols-2">
                  {/* Left: Legacy Baseline */}
                  <div
                    className={`p-8 transition-opacity ${
                      darkMode ? 'bg-slate-900/90' : 'bg-slate-100'
                    }`}
                    style={{ opacity: sliderPos < 20 ? 0.45 : 1 }}
                  >
                    <div className="inline-block px-2.5 py-1 rounded bg-rose-500/15 text-rose-600 dark:text-rose-400 text-xs font-mono font-bold mb-4">
                      LEGACY AGENCY BASELINE
                    </div>
                    <h3 className="text-xl font-bold mb-4">4.2s LCP • Static Forms • Manual Triage</h3>
                    <ul className="space-y-2.5 text-sm opacity-80">
                      <li>• Monolithic unindexed queries causing 900ms+ API stalls</li>
                      <li>• Manual spreadsheet reconciliation & email ticket bottlenecks</li>
                      <li>• Single-region deployments with zero automated failover</li>
                    </ul>
                  </div>

                  {/* Right: Cynbit 2.0 Architecture */}
                  <div
                    className="p-8 bg-gradient-to-br from-[#056368] to-[#033b3e] text-white"
                    style={{ opacity: sliderPos > 80 ? 1 : 0.95 }}
                  >
                    <div className="inline-block px-2.5 py-1 rounded bg-teal-300/20 text-teal-200 text-xs font-mono font-bold mb-4">
                      CYNBIT 2.0 ARCHITECTURE
                    </div>
                    <h3 className="text-xl font-bold mb-4">0.9s LCP • Live AI Studio • 99.99% SLA</h3>
                    <ul className="space-y-2.5 text-sm text-teal-50">
                      <li>• Sub-20ms ap-south-1 edge routing with PostgreSQL RLS & Redis</li>
                      <li>• Autonomous Gemini AI agents for triage, PR audits & billing</li>
                      <li>• Zero-Trust observability with OpenTelemetry trace logging</li>
                    </ul>
                  </div>
                </div>
                <div className="px-6 py-4 border-t border-teal-900/10 flex items-center gap-4">
                  <span className="text-xs font-mono font-semibold">Legacy</span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={sliderPos}
                    onChange={(e) => setSliderPos(Number(e.target.value))}
                    className="w-full accent-[#056368] cursor-ew-resize"
                  />
                  <span className="text-xs font-mono font-semibold text-[#056368] dark:text-teal-300">
                    Cynbit 2.0
                  </span>
                </div>
              </div>
            </section>

            {/* INTERACTIVE INDUSTRY BLUEPRINT SWITCHER (SECTION 9) */}
            <section className="py-12 px-4 sm:px-6 max-w-7xl mx-auto">
              <div className="mb-6">
                <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#056368] dark:text-teal-400">
                  VERTICAL SOLUTIONS
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">
                  Interactive Industry Blueprint Switcher
                </h2>
              </div>

              <div className="flex flex-wrap gap-2 mb-6">
                {Object.keys(INDUSTRY_BLUEPRINTS).map((ind) => {
                  const Icon = INDUSTRY_BLUEPRINTS[ind].icon;
                  return (
                    <button
                      key={ind}
                      onClick={() => {
                        setActiveIndustry(ind);
                        playChime(540);
                      }}
                      className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 border transition-all ${
                        activeIndustry === ind
                          ? 'bg-[#056368] text-white border-[#056368]'
                          : `${cardSurface} hover:border-[#056368]`
                      }`}
                    >
                      <Icon className="w-4 h-4" /> {ind}
                    </button>
                  );
                })}
              </div>

              {(() => {
                const bp = INDUSTRY_BLUEPRINTS[activeIndustry];
                return (
                  <div className={`p-6 sm:p-8 rounded-2xl border grid md:grid-cols-3 gap-6 ${cardSurface}`}>
                    <div>
                      <div className="text-xs font-mono uppercase opacity-65 mb-2">
                        Compliance & Trust Guardrails
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {bp.compliance.map((tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-1 rounded-md bg-[#056368]/10 text-[#056368] dark:text-teal-300 text-xs font-mono font-semibold"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <div className="mt-5 text-xs font-mono uppercase opacity-65 mb-1">
                        Reference Stack
                      </div>
                      <div className="text-sm font-mono font-semibold">{bp.stack}</div>
                    </div>

                    <div>
                      <div className="text-xs font-mono uppercase opacity-65 mb-2">
                        Production Use Cases
                      </div>
                      <ul className="space-y-2 text-sm">
                        {bp.useCases.map((u) => (
                          <li key={u} className="flex items-start gap-2">
                            <CheckCircle2 className="w-4 h-4 text-[#056368] dark:text-teal-400 shrink-0 mt-0.5" />
                            <span>{u}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <div className="text-xs font-mono uppercase opacity-65 mb-2">
                        Verified Client Deployments
                      </div>
                      <div className="space-y-2">
                        {bp.studies.map((st) => (
                          <div
                            key={st}
                            className={`p-3 rounded-xl border flex items-center justify-between ${subtleSurface}`}
                          >
                            <span className="font-semibold text-sm">{st}</span>
                            <button
                              onClick={() => setActivePage('Case Studies')}
                              className="text-xs font-mono text-[#056368] dark:text-teal-300 hover:underline"
                            >
                              Inspect →
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </section>

            {/* ENGAGEMENT MODEL & POD SIZE COMPARATOR (SECTION 9) */}
            <section className="py-12 px-4 sm:px-6 max-w-7xl mx-auto">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                  <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#056368] dark:text-teal-400">
                    FLEXIBLE SCALING
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">
                    Engagement Models & Engineering Pod Comparator
                  </h2>
                </div>
                <div className={`px-4 py-2.5 rounded-xl border flex items-center gap-3 ${cardSurface}`}>
                  <span className="text-xs font-mono font-semibold">
                    Pod Size: <strong className="text-[#056368] dark:text-teal-300">{podSize} Engineers</strong>
                  </span>
                  <input
                    type="range"
                    min="2"
                    max="8"
                    value={podSize}
                    onChange={(e) => setPodSize(Number(e.target.value))}
                    className="w-28 accent-[#056368]"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                {[
                  {
                    name: 'Fixed-Scope MVP Sprint',
                    baseInr: 185000,
                    unit: '/ sprint (4 wks)',
                    desc: 'Rapid zero-to-one product launch with full source handoff, CI/CD, and cloud setup.',
                    features: ['Dedicated Tech Lead + UI/UX', 'Weekly Staging Demos', '100% IP Ownership'],
                  },
                  {
                    name: 'Dedicated Engineering Pod',
                    baseInr: podSize * 72000,
                    unit: `/ month (${podSize} eng)`,
                    featured: true,
                    desc: 'Embedded full-stack & cloud pod velocity-matched to your internal product roadmap.',
                    features: [`${podSize} Vetted Cynbit Engineers`, 'Daily Standups & Slack Sync', '99.99% SLA Support'],
                  },
                  {
                    name: 'AI Automation Retainer',
                    baseInr: 145000,
                    unit: '/ month',
                    desc: 'Continuous deployment of internal LLM copilots, RAG pipelines, and workflow agents.',
                    features: ['Custom Gemini/LLM Agents', 'DPDP & Zero-Trust Audit', 'ROI Telemetry Dashboard'],
                  },
                ].map((tier) => (
                  <div
                    key={tier.name}
                    className={`p-6 rounded-2xl border flex flex-col justify-between ${
                      tier.featured
                        ? 'border-[#056368] ring-2 ring-[#056368]/20 ' + cardSurface
                        : cardSurface
                    }`}
                  >
                    <div>
                      {tier.featured && (
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#056368] text-white text-[10px] font-mono font-bold mb-3">
                          MOST POPULAR
                        </span>
                      )}
                      <h3 className="text-lg font-bold">{tier.name}</h3>
                      <div className="mt-3 flex items-baseline gap-1">
                        <span className="text-3xl font-extrabold font-mono text-[#056368] dark:text-teal-300">
                          {formatPrice(tier.baseInr)}
                        </span>
                        <span className="text-xs opacity-70 font-mono">{tier.unit}</span>
                      </div>
                      <p className="mt-3 text-sm opacity-80">{tier.desc}</p>
                      <ul className="mt-4 space-y-2 text-sm">
                        {tier.features.map((f) => (
                          <li key={f} className="flex items-center gap-2">
                            <Check className="w-4 h-4 text-[#056368] dark:text-teal-400" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <button
                      onClick={() => {
                        setCallBooked(false);
                        document.getElementById('executive-booking')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="mt-6 w-full py-2.5 rounded-xl bg-[#056368] hover:bg-[#044e52] text-white text-xs font-bold transition-colors"
                    >
                      Configure {tier.name}
                    </button>
                  </div>
                ))}
              </div>
            </section>

            {/* INSTANT WEBSITE & AI READINESS GRADER (SECTION 12) */}
            <section className="py-12 px-4 sm:px-6 max-w-7xl mx-auto">
              <div className={`p-6 sm:p-8 rounded-2xl border ${cardSurface}`}>
                <div className="max-w-2xl">
                  <span className="text-xs font-mono font-bold uppercase text-[#056368] dark:text-teal-400">
                    FREE ARCHITECTURAL AUDIT
                  </span>
                  <h2 className="text-2xl font-extrabold mt-1">
                    Instant Website & AI Readiness Grader
                  </h2>
                  <p className="text-sm opacity-80 mt-1">
                    Enter your product or company URL to benchmark Digital Maturity (/100) and receive 3 tailored engineering recommendations.
                  </p>
                </div>

                <form onSubmit={handleRunGrader} className="mt-5 flex flex-col sm:flex-row gap-3 max-w-2xl">
                  <input
                    type="text"
                    placeholder="https://yourcompany.com"
                    value={graderUrl}
                    onChange={(e) => setGraderUrl(e.target.value)}
                    className={`flex-1 px-4 py-2.5 rounded-xl border text-sm outline-none focus:border-[#056368] ${subtleSurface}`}
                  />
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-[#056368] hover:bg-[#044e52] text-white font-semibold text-sm shrink-0"
                  >
                    Analyze Readiness
                  </button>
                </form>

                {graderResult && (
                  <div className={`mt-6 p-5 rounded-xl border grid md:grid-cols-3 gap-6 ${subtleSurface}`}>
                    <div className="flex flex-col justify-center">
                      <div className="text-xs font-mono uppercase opacity-70">Digital Maturity Score</div>
                      <div className="text-4xl font-extrabold font-mono text-[#056368] dark:text-teal-300 mt-1">
                        {graderResult.score}/100
                      </div>
                      <div className="text-xs font-mono opacity-75 mt-1 truncate">{graderResult.url}</div>
                    </div>
                    <div className="md:col-span-2">
                      <div className="text-xs font-mono uppercase opacity-70 mb-2">
                        Top 3 Cynbit Engineering Recommendations
                      </div>
                      <ul className="space-y-2 text-sm">
                        {graderResult.recs.map((r, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <Sparkles className="w-4 h-4 text-[#056368] dark:text-teal-400 shrink-0 mt-0.5" />
                            <span>{r}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* BUILT-IN IST DISCOVERY CALL SCHEDULER & EXECUTIVE BRIEF EXPORTER (SECTION 8) */}
            <section id="executive-booking" className="py-12 px-4 sm:px-6 max-w-7xl mx-auto">
              <div className="grid lg:grid-cols-2 gap-6">
                {/* Discovery Call Calendar */}
                <div className={`p-6 sm:p-8 rounded-2xl border ${cardSurface}`}>
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#056368] dark:text-teal-400">
                    <Calendar className="w-4 h-4" /> DISCOVERY CALL SCHEDULER
                  </div>
                  <h3 className="text-xl font-extrabold mt-1">Lock an IST Architecture Session</h3>
                  <div className="mt-4 space-y-4">
                    <div>
                      <label className="block text-xs font-mono uppercase opacity-70 mb-1">
                        Your Name / Organization
                      </label>
                      <input
                        type="text"
                        placeholder="e.g., Rohan Mehta — FinGrid Labs"
                        value={callName}
                        onChange={(e) => setCallName(e.target.value)}
                        className={`w-full px-3.5 py-2 rounded-xl border text-sm outline-none ${subtleSurface}`}
                      />
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-mono uppercase opacity-70 mb-1">
                          Select Date
                        </label>
                        <input
                          type="date"
                          value={callDate}
                          onChange={(e) => setCallDate(e.target.value)}
                          className={`w-full px-3.5 py-2 rounded-xl border text-sm outline-none ${subtleSurface}`}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono uppercase opacity-70 mb-1">
                          IST Time Slot
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                          {['11:00 AM IST', '03:00 PM IST', '06:30 PM IST'].map((slot) => (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => setCallSlot(slot)}
                              className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold border ${
                                callSlot === slot
                                  ? 'bg-[#056368] text-white border-[#056368]'
                                  : subtleSurface
                              }`}
                            >
                              {slot}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setCallBooked(true);
                        playChime(720);
                      }}
                      className="w-full py-2.5 rounded-xl bg-[#056368] hover:bg-[#044e52] text-white font-semibold text-sm"
                    >
                      Confirm Discovery Call
                    </button>
                    {callBooked && (
                      <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs font-mono">
                        Confirmed for <strong>{callName || 'Executive Guest'}</strong> on{' '}
                        <strong>{callDate}</strong> at <strong>{callSlot}</strong>. Calendar invite dispatched from Jaipur HQ.
                      </div>
                    )}
                  </div>
                </div>

                {/* Custom Executive Brief Exporter */}
                <div className={`p-6 sm:p-8 rounded-2xl border flex flex-col justify-between ${cardSurface}`}>
                  <div>
                    <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#056368] dark:text-teal-400">
                      <FileText className="w-4 h-4" /> EXECUTIVE BRIEF GENERATOR
                    </div>
                    <h3 className="text-xl font-extrabold mt-1">
                      Export Custom Cynbit-Executive-Brief.md
                    </h3>
                    <p className="text-sm opacity-80 mt-1">
                      Select the Cynbit capabilities you are evaluating to download a board-ready Markdown brief.
                    </p>
                    <div className="mt-4 grid sm:grid-cols-2 gap-2">
                      {[
                        'AI Automation & Agents',
                        'Custom SaaS Engineering',
                        'Cynbit Studio',
                        'TenantEase',
                        'Revio AI',
                        'BitElevate',
                      ].map((item) => {
                        const checked = selectedOfferings.includes(item);
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() =>
                              setSelectedOfferings((prev) =>
                                checked ? prev.filter((x) => x !== item) : [...prev, item]
                              )
                            }
                            className={`p-2.5 rounded-xl border text-left text-xs font-semibold flex items-center gap-2 ${
                              checked
                                ? 'border-[#056368] bg-[#056368]/10 text-[#056368] dark:text-teal-300'
                                : subtleSurface
                            }`}
                          >
                            <CheckCircle2 className={`w-4 h-4 ${checked ? 'opacity-100' : 'opacity-30'}`} />
                            <span>{item}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      const md = `# Cynbit Technologies — Executive Architecture Brief\n\n- **Prepared For:** ${callName || 'Enterprise Stakeholder'}\n- **Preferred Currency:** ${currency}\n- **Recommended Pod Size:** ${podSize} Engineers (${formatPrice(podSize * 72000)}/mo)\n- **Headquarters:** Pratap Nagar, Jaipur (ap-south-1)\n\n## Selected Capabilities\n${selectedOfferings.map((o) => `- **${o}**: Enterprise SLA-backed deployment with Zero-Trust & DPDP guardrails.`).join('\n')}\n\n## Next Step\nScheduled Discovery Slot: ${callDate} @ ${callSlot}\n`;
                      downloadTextFile('Cynbit-Executive-Brief.md', md);
                    }}
                    className="mt-6 w-full py-2.5 rounded-xl bg-[#056368] hover:bg-[#044e52] text-white font-semibold text-sm flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" /> Download Cynbit-Executive-Brief.md
                  </button>
                </div>
              </div>
            </section>

            {/* LEADERSHIP & FOUNDERS WITH HOVER LINKEDIN BADGES (SECTION 3) */}
            <section className="py-12 px-4 sm:px-6 max-w-7xl mx-auto">
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#056368] dark:text-teal-400">
                LEADERSHIP
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold mt-1 mb-6">
                Founding Engineering Leadership
              </h2>
              <div className="grid md:grid-cols-3 gap-6">
                {[
                  { name: 'Mohak Saini', role: 'Co-Founder & Chief Architect', focus: 'Distributed Cloud, SaaS & Enterprise Strategy' },
                  { name: 'Ashutosh Upadhyay', role: 'Co-Founder & Head of AI Systems', focus: 'Autonomous Agents, LLM Pipelines & Telemetry' },
                  { name: 'Dhawan Nama', role: 'Co-Founder & Director of Engineering', focus: 'Product Delivery, BitElevate & DevOps Excellence' },
                ].map((f) => (
                  <div
                    key={f.name}
                    className={`group p-6 rounded-2xl border relative transition-all hover:border-[#056368] ${cardSurface}`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="w-12 h-12 rounded-2xl bg-[#056368] text-white font-extrabold text-lg flex items-center justify-center">
                        {f.name.split(' ').map((n) => n[0]).join('')}
                      </div>
                      <a
                        href="https://www.linkedin.com"
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${f.name} LinkedIn`}
                        className="opacity-70 group-hover:opacity-100 group-hover:scale-110 transition-all px-2.5 py-1 rounded-lg bg-[#0A66C2] text-white text-xs font-bold flex items-center gap-1"
                      >
                        <span>in</span>
                      </a>
                    </div>
                    <h3 className="text-lg font-extrabold mt-4">{f.name}</h3>
                    <div className="text-xs font-mono text-[#056368] dark:text-teal-300 font-semibold mt-0.5">
                      {f.role}
                    </div>
                    <p className="text-sm opacity-80 mt-3">{f.focus}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* BLOG WITH PAGINATION (1 2) & SINGLE CLEAN READER MODAL (SECTIONS 1 & 3) */}
            <section className="py-12 px-4 sm:px-6 max-w-7xl mx-auto">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#056368] dark:text-teal-400">
                    ENGINEERING INSIGHTS
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">Cynbit Architecture Blog</h2>
                </div>
                <div className="flex items-center gap-1.5">
                  {[1, 2].map((p) => (
                    <button
                      key={p}
                      onClick={() => setBlogPage(p)}
                      className={`w-8 h-8 rounded-lg font-mono text-xs font-bold border ${
                        blogPage === p
                          ? 'bg-[#056368] text-white border-[#056368]'
                          : cardSurface
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {paginatedBlogs.map((post) => {
                  const saved = bookmarks.includes(post.id);
                  return (
                    <div key={post.id} className={`p-6 rounded-2xl border flex flex-col justify-between ${cardSurface}`}>
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span className="px-2.5 py-0.5 rounded bg-[#056368]/10 text-[#056368] dark:text-teal-300 text-xs font-mono font-bold">
                            {post.tag}
                          </span>
                          <button
                            onClick={() => toggleBookmark(post.id)}
                            className="p-1.5 rounded-lg hover:bg-[#056368]/10"
                            title="Bookmark Article"
                          >
                            {saved ? (
                              <BookmarkCheck className="w-4 h-4 text-[#056368] dark:text-teal-300" />
                            ) : (
                              <Bookmark className="w-4 h-4 opacity-60" />
                            )}
                          </button>
                        </div>
                        <h3 className="text-lg font-extrabold">{post.title}</h3>
                        <p className="text-sm opacity-80 mt-2">{post.excerpt}</p>
                      </div>
                      <div className="mt-5 pt-4 border-t border-teal-900/10 flex items-center justify-between text-xs font-mono">
                        <span className="opacity-70">{post.date} • {post.readTime}</span>
                        <button
                          onClick={() => {
                            setActiveBlog(post);
                            setBlogProgress(15);
                            playChime(580);
                          }}
                          className="text-[#056368] dark:text-teal-300 font-bold hover:underline"
                        >
                          Read Article →
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* JAIPUR HQ LOCATION CARD & INSTANT 15-MIN VOICE CALLBACK (SECTION 4) */}
            <section className="py-12 px-4 sm:px-6 max-w-7xl mx-auto">
              <div
                onMouseMove={handleAuroraMove}
                className="aurora-card p-6 sm:p-8 rounded-2xl bg-[#042326] text-white border border-teal-700/40 flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
              >
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-mono text-teal-300 mb-2">
                    <MapPin className="w-4 h-4" /> PRATAP NAGAR HQ • JAIPUR, INDIA
                  </div>
                  <h3 className="text-2xl font-extrabold">
                    26.8012° N, 75.8195° E • Region: <span className="text-teal-300 font-mono">ap-south-1</span>
                  </h3>
                  <p className="text-sm text-teal-100/80 mt-1">
                    Direct engineering command center supporting enterprise SaaS architecture & AI deployments.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setCallbackConfirmed(false);
                    setCallbackModalOpen(true);
                  }}
                  className="px-5 py-3 rounded-xl bg-teal-400 hover:bg-teal-300 text-slate-950 font-extrabold text-xs sm:text-sm flex items-center gap-2 shrink-0"
                >
                  <Phone className="w-4 h-4" /> Request Instant 15-Min Voice Callback
                </button>
              </div>
            </section>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* 2. SERVICES VIEW (WITH AURORA SPOTLIGHT DARK CARDS — SECTION 2)    */}
        {/* ------------------------------------------------------------------ */}
        {activePage === 'Services' && (
          <section className="py-14 px-4 sm:px-6 max-w-7xl mx-auto space-y-12">
            <div>
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#056368] dark:text-teal-400">
                ENGINEERING & AI CAPABILITIES
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold mt-1">
                Domain Mastery & Architectural Lifecycle
              </h1>
            </div>

            {/* Dark Aurora Spotlight Cards */}
            <div className="grid md:grid-cols-2 gap-6">
              {[
                {
                  badge: 'DOMAIN MASTERY',
                  title: 'Full-Stack Multi-Tenant SaaS Engineering',
                  desc: 'End-to-end product architecture with React 18, Node.js, PostgreSQL Row-Level Security, and sub-20ms Redis caching.',
                  metrics: ['99.99% Uptime SLA', 'Zero-Trust Auth', 'Auto-Scaling K8s'],
                },
                {
                  badge: 'ARCHITECTURAL LIFECYCLE',
                  title: 'Autonomous AI Agents & RAG Pipelines',
                  desc: 'Production Gemini & LLM workflows with schema validation, voice interfaces, and human-in-the-loop audit trails.',
                  metrics: ['3x Ops Velocity', 'DPDP Compliant', 'OpenTelemetry Traces'],
                },
                {
                  badge: 'CLOUD & DEVOPS',
                  title: 'ap-south-1 Cloud Mesh & Security Hardening',
                  desc: 'Infrastructure-as-Code, automated CI/CD gates, DDoS mitigation, and real-time latency observability.',
                  metrics: ['12ms Jaipur Core', 'ISO 9001:2015', 'SOC2-Aligned'],
                },
                {
                  badge: 'PRODUCT MODERNIZATION',
                  title: 'Legacy Monolith to Edge Microservices',
                  desc: 'Zero-downtime database migrations and sub-second Core Web Vitals optimization for high-growth enterprises.',
                  metrics: ['0.9s Target LCP', 'Zero Data Loss', 'Modular APIs'],
                },
              ].map((svc) => (
                <div
                  key={svc.title}
                  onMouseMove={handleAuroraMove}
                  className="aurora-card p-7 rounded-2xl bg-[#042326] text-white border border-teal-700/40"
                >
                  <span className="text-[11px] font-mono font-bold text-teal-300 tracking-wider">
                    {svc.badge}
                  </span>
                  <h3 className="text-xl font-extrabold mt-2">{svc.title}</h3>
                  <p className="text-sm text-teal-100/80 mt-2 leading-relaxed">{svc.desc}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {svc.metrics.map((m) => (
                      <span
                        key={m}
                        className="px-2.5 py-1 rounded-lg bg-teal-400/15 text-teal-200 text-xs font-mono"
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* 3. PRODUCT SUITE VIEW (LIVE INTERACTIVE CHARTS — SECTION 2 & 5)    */}
        {/* ------------------------------------------------------------------ */}
        {activePage === 'Product Suite' && (
          <section className="py-14 px-4 sm:px-6 max-w-7xl mx-auto space-y-10">
            <div>
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#056368] dark:text-teal-400">
                PROPRIETARY PLATFORMS
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold mt-1">
                Cynbit Live Interactive Product Suite
              </h1>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              {/* 1. TenantEase Bar Chart */}
              <div className={`p-6 rounded-2xl border flex flex-col justify-between ${cardSurface}`}>
                <div>
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded bg-[#056368]/10 text-[#056368] dark:text-teal-300 text-xs font-mono font-bold">
                      TENANTEASE
                    </span>
                    <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      100% TARGET
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold mt-3">Monthly Collection Efficiency</h3>
                  <p className="text-xs opacity-75 mt-1">
                    Hover bars for monthly ledger reconciliation & automated rent settlement.
                  </p>

                  {/* Interactive Bar Chart */}
                  <div className="mt-6 h-44 flex items-end gap-2.5 pt-6 border-b border-teal-900/15 relative">
                    {[
                      { m: 'Jul', pct: 84, vol: 420000 },
                      { m: 'Aug', pct: 89, vol: 465000 },
                      { m: 'Sep', pct: 92, vol: 510000 },
                      { m: 'Oct', pct: 96, vol: 548000 },
                      { m: 'Nov', pct: 99, vol: 590000 },
                      { m: 'Dec', pct: 100, vol: 625000 },
                    ].map((b, idx) => (
                      <div
                        key={b.m}
                        onMouseEnter={() => setHoveredBar(idx)}
                        onMouseLeave={() => setHoveredBar(null)}
                        className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end relative cursor-pointer"
                      >
                        {hoveredBar === idx && (
                          <div className="absolute -top-8 bg-slate-900 text-white text-[10px] font-mono px-2 py-1 rounded shadow whitespace-nowrap z-10">
                            {b.pct}% ({formatPrice(b.vol)})
                          </div>
                        )}
                        <div
                          style={{ height: `${b.pct}%` }}
                          className="w-full rounded-t-lg bg-[#056368] hover:bg-teal-500 transition-all"
                        />
                        <span className="text-[11px] font-mono opacity-75">{b.m}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* TenantEase Multi-Currency Ledger Row */}
                <div className={`mt-4 p-3 rounded-xl border text-xs font-mono flex justify-between ${subtleSurface}`}>
                  <span>Avg Unit Settlement:</span>
                  <strong className="text-[#056368] dark:text-teal-300">{formatPrice(28500)}/mo</strong>
                </div>
              </div>

              {/* 2. Revio Multi-Location Sentiment Bar */}
              <div className={`p-6 rounded-2xl border flex flex-col justify-between ${cardSurface}`}>
                <div>
                  <span className="px-2.5 py-0.5 rounded bg-[#056368]/10 text-[#056368] dark:text-teal-300 text-xs font-mono font-bold">
                    REVIO AI
                  </span>
                  <h3 className="text-lg font-extrabold mt-3">Multi-Location Sentiment Bar</h3>
                  <p className="text-xs opacity-75 mt-1">
                    Switch active regional hubs to inspect live NLP customer sentiment telemetry.
                  </p>

                  {/* Branch Tabs */}
                  <div className="mt-4 flex gap-1.5">
                    {['Jaipur HQ', 'Bengaluru', 'Mumbai'].map((branch) => (
                      <button
                        key={branch}
                        onClick={() => {
                          setRevioBranch(branch);
                          playChime(580);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold border ${
                          revioBranch === branch
                            ? 'bg-[#056368] text-white border-[#056368]'
                            : subtleSurface
                        }`}
                      >
                        {branch}
                      </button>
                    ))}
                  </div>

                  {(() => {
                    const scores = { 'Jaipur HQ': 94, Bengaluru: 97, Mumbai: 92 };
                    const val = scores[revioBranch];
                    return (
                      <div className="mt-6">
                        <div className="flex justify-between text-xs font-mono font-bold mb-2">
                          <span>{revioBranch} Positive Index</span>
                          <span className="text-[#056368] dark:text-teal-300">{val}%</span>
                        </div>
                        <div className="w-full h-4 rounded-full bg-teal-950/15 overflow-hidden">
                          <div
                            style={{ width: `${val}%` }}
                            className="h-full bg-gradient-to-r from-[#056368] to-teal-400 transition-all duration-500 rounded-full"
                          />
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* Revio Access Hierarchy Dark Aurora Box */}
                <div
                  onMouseMove={handleAuroraMove}
                  className="aurora-card mt-6 p-4 rounded-xl bg-[#042326] text-white text-xs font-mono"
                >
                  <div className="text-teal-300 font-bold">REVIO ACCESS HIERARCHY</div>
                  <div className="mt-1 opacity-85">HQ Admin → Regional Lead → Store Manager (RBAC)</div>
                </div>
              </div>

              {/* 3. Cynbit Studio Mini 4-Axis SVG Skill Radar */}
              <div className={`p-6 rounded-2xl border flex flex-col justify-between ${cardSurface}`}>
                <div>
                  <span className="px-2.5 py-0.5 rounded bg-[#056368]/10 text-[#056368] dark:text-teal-300 text-xs font-mono font-bold">
                    CYNBIT STUDIO
                  </span>
                  <h3 className="text-lg font-extrabold mt-3">4-Axis Architectural Quality Radar</h3>
                  <p className="text-xs opacity-75 mt-1">
                    Benchmarking Latency, Security, Scalability, and Maintainability across generated blueprints.
                  </p>

                  {/* Compact SVG 4-Axis Radar */}
                  <div className="mt-4 flex justify-center">
                    <svg viewBox="0 0 220 220" className="w-48 h-48">
                      {[80, 60, 40, 20].map((r) => (
                        <polygon
                          key={r}
                          points={`110,${110 - r} ${110 + r},110 110,${110 + r} ${110 - r},110`}
                          fill="none"
                          stroke="currentColor"
                          strokeOpacity="0.18"
                        />
                      ))}
                      <line x1="110" y1="30" x2="110" y2="190" stroke="currentColor" strokeOpacity="0.2" />
                      <line x1="30" y1="110" x2="190" y2="110" stroke="currentColor" strokeOpacity="0.2" />
                      <polygon
                        points="110,36 184,110 110,182 40,110"
                        fill="rgba(5, 99, 104, 0.35)"
                        stroke="#056368"
                        strokeWidth="2.5"
                      />
                      <text x="110" y="20" textAnchor="middle" fontSize="10" fill="currentColor" className="font-mono">
                        Latency (96)
                      </text>
                      <text x="195" y="113" textAnchor="start" fontSize="10" fill="currentColor" className="font-mono">
                        Security
                      </text>
                      <text x="110" y="208" textAnchor="middle" fontSize="10" fill="currentColor" className="font-mono">
                        Scalability (95)
                      </text>
                      <text x="25" y="113" textAnchor="end" fontSize="10" fill="currentColor" className="font-mono">
                        Maintain
                      </text>
                    </svg>
                  </div>
                </div>

                <button
                  onClick={() => setActivePage('Cynbit AI Studio')}
                  className="w-full py-2.5 rounded-xl bg-[#056368] text-white text-xs font-bold hover:bg-[#044e52]"
                >
                  Open Full SVG Architecture Studio →
                </button>
              </div>
            </div>
          </section>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* 4. CASE STUDIES VIEW (ALL 11 PROJECTS + ROI SIMULATOR — SEC 3 & 12)*/}
        {/* ------------------------------------------------------------------ */}
        {activePage === 'Case Studies' && (
          <section className="py-14 px-4 sm:px-6 max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#056368] dark:text-teal-400">
                  VERIFIED DEPLOYMENTS (11)
                </span>
                <h1 className="text-3xl sm:text-4xl font-extrabold mt-1">
                  Enterprise Case Study Library
                </h1>
              </div>

              {/* Category Filters */}
              <div className="flex flex-wrap gap-2">
                {['ALL', 'SOFTWARE DEV', 'AI AUTOMATION', 'CLOUD & SAAS'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => {
                      setCaseFilter(cat);
                      playChime(520);
                    }}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold border ${
                      caseFilter === cat
                        ? 'bg-[#056368] text-white border-[#056368]'
                        : cardSurface
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCases.map((cs) => {
                const saved = bookmarks.includes(cs.id);
                return (
                  <div
                    key={cs.id}
                    className={`p-6 rounded-2xl border flex flex-col justify-between hover:border-[#056368] transition-all ${cardSurface}`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="px-2.5 py-0.5 rounded bg-[#056368]/10 text-[#056368] dark:text-teal-300 text-[11px] font-mono font-bold">
                          {cs.category}
                        </span>
                        <button
                          onClick={() => toggleBookmark(cs.id)}
                          title="Save to Shortlist"
                          className="p-1.5 rounded-lg hover:bg-[#056368]/10"
                        >
                          {saved ? (
                            <BookmarkCheck className="w-4 h-4 text-[#056368] dark:text-teal-300" />
                          ) : (
                            <Bookmark className="w-4 h-4 opacity-60" />
                          )}
                        </button>
                      </div>
                      <h3 className="text-xl font-extrabold">{cs.title}</h3>
                      <div className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-bold mt-1">
                        {cs.metric}
                      </div>
                      <p className="text-sm opacity-80 mt-3">{cs.summary}</p>
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {cs.stack.map((st) => (
                          <span key={st} className={`px-2 py-0.5 rounded text-[11px] font-mono border ${subtleSurface}`}>
                            {st}
                          </span>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setActiveCaseStudy(cs);
                        playChime(600);
                      }}
                      className="mt-6 w-full py-2.5 rounded-xl bg-[#056368] hover:bg-[#044e52] text-white text-xs font-bold flex items-center justify-center gap-1.5"
                    >
                      Inspect & Simulate ROI <ArrowUpRight className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* 5. BITELEVATE CAMPUS, MENTOR & RECRUITER SUITE (SECTIONS 3,4,7,10) */}
        {/* ------------------------------------------------------------------ */}
        {activePage === 'BitElevate' && (
          <section className="py-14 px-4 sm:px-6 max-w-7xl mx-auto space-y-12">
            {/* Dark Aurora Spotlight Header + Checkout Card */}
            <div className="grid lg:grid-cols-3 gap-6">
              <div
                onMouseMove={handleAuroraMove}
                className="aurora-card lg:col-span-2 p-8 rounded-2xl bg-[#042326] text-white border border-teal-700/40 flex flex-col justify-between"
              >
                <div>
                  <span className="px-3 py-1 rounded-full bg-teal-400/20 text-teal-200 text-xs font-mono font-bold">
                    BITELEVATE 60-DAY ENGINEERING COHORT
                  </span>
                  <h1 className="text-3xl sm:text-4xl font-extrabold mt-4">
                    Ship Real Production PRs. Survive the Day-18 War Room.
                  </h1>
                  <p className="text-sm sm:text-base text-teal-100/80 mt-3 max-w-2xl">
                    Built for ambitious student developers: mentor-reviewed Git branches, PostgreSQL/Redis architecture labs, AI mock interviews, and QR-verified credentials.
                  </p>

                  {/* 60-Day GitHub Contribution Heatmap (Section 7) */}
                  <div className="mt-6">
                    <div className="text-xs font-mono text-teal-300 mb-2">
                      60-DAY COHORT COMMIT CADENCE HEATMAP
                    </div>
                    <div className="grid grid-cols-15 sm:grid-cols-20 gap-1.5 max-w-xl">
                      {Array.from({ length: 60 }, (_, i) => {
                        const lvl = (i * 7 + 3) % 4;
                        const shades = [
                          'bg-teal-950 border border-teal-800/50',
                          'bg-teal-700',
                          'bg-teal-500',
                          'bg-emerald-300',
                        ];
                        return (
                          <div
                            key={i}
                            title={`Day ${i + 1}: ${lvl + 2} merged commits`}
                            className={`h-3.5 rounded-sm ${shades[lvl]}`}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap gap-3">
                  <button
                    onClick={() => setSyllabusModalOpen(true)}
                    className="px-5 py-2.5 rounded-xl bg-teal-400 hover:bg-teal-300 text-slate-950 font-extrabold text-xs sm:text-sm"
                  >
                    View Full 60-Day Syllabus
                  </button>
                </div>
              </div>

              {/* Interactive Checkout & Referral Card (Section 4) */}
              <div className={`p-6 rounded-2xl border flex flex-col justify-between ${cardSurface}`}>
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-[#056368] dark:text-teal-300">
                      COHORT ENROLLMENT
                    </span>
                    {discountApplied && (
                      <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[11px] font-mono font-bold">
                        CYNBIT200 APPLIED
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold font-mono text-[#056368] dark:text-teal-300">
                      {formatPrice(finalSprintPriceInr)}
                    </span>
                    {discountApplied && (
                      <span className="text-sm line-through opacity-50 font-mono">
                        {formatPrice(1499)}
                      </span>
                    )}
                  </div>

                  {/* Payment Method Pills */}
                  <div className="mt-4">
                    <div className="text-xs font-mono uppercase opacity-70 mb-1.5">
                      Payment Method
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {['UPI / GPay', 'PhonePe', 'Debit / Credit Card'].map((pm) => (
                        <button
                          key={pm}
                          type="button"
                          onClick={() => setPaymentMethod(pm)}
                          className={`p-2 rounded-lg text-[11px] font-semibold border text-center ${
                            paymentMethod === pm
                              ? 'bg-[#056368] text-white border-[#056368]'
                              : subtleSurface
                          }`}
                        >
                          {pm}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Referral Code Input */}
                  <div className="mt-4">
                    <div className="text-xs font-mono uppercase opacity-70 mb-1.5">
                      Referral Code (Try CYNBIT200)
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="CYNBIT200"
                        value={referralCode}
                        onChange={(e) => setReferralCode(e.target.value)}
                        className={`flex-1 px-3 py-2 rounded-lg border text-xs font-mono uppercase outline-none ${subtleSurface}`}
                      />
                      <button
                        type="button"
                        onClick={handleApplyReferral}
                        className="px-3 py-2 rounded-lg bg-[#056368]/15 text-[#056368] dark:text-teal-300 text-xs font-bold"
                      >
                        Apply
                      </button>
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                  <button
                    onClick={() => {
                      setEnrolledSuccess(true);
                      playChime(740);
                    }}
                    className="w-full py-3 rounded-xl bg-[#056368] hover:bg-[#044e52] text-white font-bold text-sm"
                  >
                    Enroll via {paymentMethod}
                  </button>
                  {enrolledSuccess && (
                    <div className="mt-3 p-2.5 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-mono">
                      Seat reserved! Onboarding repo invite sent.
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* AI Mock Technical Interview Simulator + University NOC Generator (Section 10) */}
            <div className="grid lg:grid-cols-2 gap-6">
              {/* AI Mock Technical Interview */}
              <div className={`p-6 rounded-2xl border ${cardSurface}`}>
                <span className="text-xs font-mono font-bold text-[#056368] dark:text-teal-400">
                  AI MOCK TECHNICAL INTERVIEWER
                </span>
                <h3 className="text-xl font-extrabold mt-1">Test Your Production Architecture</h3>
                <div className="mt-3 flex gap-2">
                  {['Full-Stack', 'Python', 'AI Systems'].map((tr) => (
                    <button
                      key={tr}
                      onClick={() => setInterviewTrack(tr)}
                      className={`px-3 py-1 rounded-lg text-xs font-mono font-bold border ${
                        interviewTrack === tr
                          ? 'bg-[#056368] text-white border-[#056368]'
                          : subtleSurface
                      }`}
                    >
                      {tr}
                    </button>
                  ))}
                </div>
                <div className={`mt-3 p-3 rounded-xl border text-xs font-mono ${subtleSurface}`}>
                  Prompt: How would you prevent duplicate payment webhooks and cache stampedes during a 50K-user flash sale?
                </div>
                <textarea
                  rows={3}
                  placeholder="Write your architectural solution here..."
                  value={interviewAnswer}
                  onChange={(e) => setInterviewAnswer(e.target.value)}
                  className={`mt-3 w-full p-3 rounded-xl border text-sm outline-none ${subtleSurface}`}
                />
                <button
                  onClick={handleRunMockInterview}
                  disabled={interviewLoading}
                  className="mt-3 px-5 py-2.5 rounded-xl bg-[#056368] text-white text-xs font-bold"
                >
                  {interviewLoading ? 'Evaluating Architecture...' : 'Submit for AI Mentor Score'}
                </button>
                {interviewFeedback && (
                  <pre className={`mt-4 p-4 rounded-xl border text-xs whitespace-pre-wrap font-mono ${subtleSurface}`}>
                    {interviewFeedback}
                  </pre>
                )}
              </div>

              {/* Instant University NOC & Offer Letter Generator + Ambassador Calculator */}
              <div className="space-y-6">
                <div className={`p-6 rounded-2xl border ${cardSurface}`}>
                  <span className="text-xs font-mono font-bold text-[#056368] dark:text-teal-400">
                    ACADEMIC CREDITS
                  </span>
                  <h3 className="text-xl font-extrabold mt-1">
                    Instant University NOC & Offer Letter Generator
                  </h3>
                  <div className="mt-3 grid sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      placeholder="Student Full Name"
                      value={nocForm.name}
                      onChange={(e) => setNocForm({ ...nocForm, name: e.target.value })}
                      className={`px-3 py-2 rounded-lg border text-xs outline-none ${subtleSurface}`}
                    />
                    <input
                      type="text"
                      placeholder="University / College Name"
                      value={nocForm.university}
                      onChange={(e) => setNocForm({ ...nocForm, university: e.target.value })}
                      className={`px-3 py-2 rounded-lg border text-xs outline-none ${subtleSurface}`}
                    />
                    <input
                      type="text"
                      placeholder="Roll Number"
                      value={nocForm.roll}
                      onChange={(e) => setNocForm({ ...nocForm, roll: e.target.value })}
                      className={`px-3 py-2 rounded-lg border text-xs outline-none ${subtleSurface}`}
                    />
                    <select
                      value={nocForm.track}
                      onChange={(e) => setNocForm({ ...nocForm, track: e.target.value })}
                      className={`px-3 py-2 rounded-lg border text-xs outline-none ${subtleSurface}`}
                    >
                      <option>Full-Stack Engineering</option>
                      <option>Python & Cloud Systems</option>
                      <option>Applied AI Agents</option>
                    </select>
                  </div>
                  <button
                    onClick={() => {
                      const safeName = (nocForm.name || 'Student').replace(/\s+/g, '-');
                      const letter = `CYNBIT TECHNOLOGIES — OFFICIAL BITELEVATE INTERNSHIP & NOC LETTER\n====================================================================\nDate: Nov 2026\nStudent Name: ${nocForm.name || 'Tamiri Sai Vaibhav'}\nRoll Number: ${nocForm.roll || '24981A0568'}\nInstitution: ${nocForm.university || 'Raghu Engineering College'}\nCohort Track: ${nocForm.track} (60-Day Intensive)\n\nTo Whom It May Concern,\nThis letter confirms that the above student is admitted into the Cynbit BitElevate 60-Day Engineering Cohort and is authorized to claim academic internship credits upon capstone verification.\n\nAuthorized Signatory,\nCynbit Technologies — Jaipur HQ (ap-south-1)\n`;
                      downloadTextFile(`BitElevate-NOC-${safeName}.txt`, letter);
                    }}
                    className="mt-4 w-full py-2.5 rounded-xl bg-[#056368] text-white text-xs font-bold flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" /> Download BitElevate-NOC-{nocForm.name || 'Student'}.txt
                  </button>
                </div>

                {/* Campus Ambassador Referral Earnings Calculator */}
                <div className={`p-6 rounded-2xl border ${cardSurface}`}>
                  <div className="flex items-center justify-between">
                    <h4 className="font-extrabold text-base">Campus Ambassador Earnings Calculator</h4>
                    <span className="font-mono text-xs font-bold text-[#056368] dark:text-teal-300">
                      {ambassadorRefs} Referrals
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="25"
                    value={ambassadorRefs}
                    onChange={(e) => setAmbassadorRefs(Number(e.target.value))}
                    className="w-full accent-[#056368] mt-3"
                  />
                  <div className="mt-3 flex items-center justify-between text-xs font-mono">
                    <span>
                      Stipend: <strong>{formatPrice(ambassadorRefs * 250)}</strong>
                    </span>
                    <span className="px-2.5 py-1 rounded bg-[#056368]/10 text-[#056368] dark:text-teal-300 font-bold">
                      {ambassadorRefs >= 10
                        ? 'Free Seat + Swag Kit Unlocked!'
                        : 'Cynbit Merch Tier (10+ unlocks Free Seat)'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Verified Talent Showcase (Section 10) */}
            <div>
              <h3 className="text-2xl font-extrabold mb-4">Verified BitElevate Talent Showcase</h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {VERIFIED_TALENT.map((cand) => (
                  <div key={cand.name} className={`p-5 rounded-2xl border ${cardSurface}`}>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10px] font-mono font-bold">
                      {cand.badge}
                    </span>
                    <h4 className="font-extrabold text-base mt-2">{cand.name}</h4>
                    <div className="text-xs opacity-75">{cand.college}</div>
                    <div className="text-xs font-mono text-[#056368] dark:text-teal-300 mt-1">
                      {cand.role}
                    </div>
                    <div className="mt-3 pt-3 border-t border-teal-900/10 flex justify-between text-xs font-mono">
                      <span>{cand.prs} Merged PRs</span>
                      <strong>{cand.score}</strong>
                    </div>
                    <button
                      onClick={() => {
                        setCallName(`Recruiter Interview: ${cand.name}`);
                        setActivePage('Home');
                      }}
                      className="mt-3 w-full py-2 rounded-lg border border-[#056368] text-[#056368] dark:text-teal-300 text-xs font-bold hover:bg-[#056368] hover:text-white transition-colors"
                    >
                      Request Interview
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* 6. AI TOOLS (10) HUB VIEW (SECTIONS 13 & 14)                        */}
        {/* ------------------------------------------------------------------ */}
        {activePage === 'AI Tools (10)' && (
          <section className="py-14 px-4 sm:px-6 max-w-7xl mx-auto">
            <div className="mb-8">
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#056368] dark:text-teal-400">
                10 LIVE GENERATIVE WORKFLOWS
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold mt-1">
                Cynbit AI Tools Hub — Business & Developers
              </h1>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              {/* Tool Selector Sidebar */}
              <div className="space-y-4">
                {['Business & Founders', 'Developers & BitElevate'].map((grp) => (
                  <div key={grp} className={`p-4 rounded-2xl border ${cardSurface}`}>
                    <div className="text-xs font-mono font-bold uppercase text-[#056368] dark:text-teal-300 mb-2.5">
                      {grp} (5)
                    </div>
                    <div className="space-y-1.5">
                      {AI_HUB_TOOLS.filter((t) => t.group === grp).map((tool) => (
                        <button
                          key={tool.id}
                          onClick={() => {
                            setActiveAiToolId(tool.id);
                            setAiToolOutput('');
                            playChime(540);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                            activeAiToolId === tool.id
                              ? 'bg-[#056368] text-white'
                              : 'hover:bg-[#056368]/10'
                          }`}
                        >
                          {tool.title}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Active AI Tool Workspace */}
              {(() => {
                const tool = AI_HUB_TOOLS.find((t) => t.id === activeAiToolId) || AI_HUB_TOOLS[0];
                return (
                  <div className={`lg:col-span-2 p-6 sm:p-8 rounded-2xl border flex flex-col justify-between ${cardSurface}`}>
                    <div>
                      <span className="px-2.5 py-0.5 rounded bg-[#056368]/10 text-[#056368] dark:text-teal-300 text-xs font-mono font-bold">
                        {tool.group}
                      </span>
                      <h2 className="text-2xl font-extrabold mt-2">{tool.title}</h2>
                      <p className="text-sm opacity-80 mt-1">{tool.desc}</p>

                      <textarea
                        rows={5}
                        placeholder={tool.placeholder}
                        value={aiToolInput}
                        onChange={(e) => setAiToolInput(e.target.value)}
                        className={`mt-5 w-full p-4 rounded-xl border text-sm outline-none focus:border-[#056368] ${subtleSurface}`}
                      />

                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <button
                          onClick={handleRunAiHubTool}
                          disabled={aiToolLoading}
                          className="px-6 py-2.5 rounded-xl bg-[#056368] hover:bg-[#044e52] text-white font-bold text-sm flex items-center gap-2"
                        >
                          <Sparkles className="w-4 h-4" />
                          {aiToolLoading ? 'Synthesizing...' : 'Generate Output'}
                        </button>

                        {aiToolOutput && (
                          <>
                            <button
                              onClick={() => {
                                navigator.clipboard?.writeText(aiToolOutput);
                                setCopiedAiOut(true);
                                setTimeout(() => setCopiedAiOut(false), 1800);
                              }}
                              className={`px-4 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 ${subtleSurface}`}
                            >
                              <Copy className="w-3.5 h-3.5" /> {copiedAiOut ? 'Copied!' : 'Copy'}
                            </button>
                            <button
                              onClick={() => downloadTextFile(`${tool.id}-output.md`, aiToolOutput)}
                              className={`px-4 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 ${subtleSurface}`}
                            >
                              <Download className="w-3.5 h-3.5" /> Export .md
                            </button>
                          </>
                        )}
                      </div>

                      {aiToolOutput && (
                        <pre className={`mt-6 p-5 rounded-xl border text-xs sm:text-sm whitespace-pre-wrap font-mono leading-relaxed ${subtleSurface}`}>
                          {aiToolOutput}
                        </pre>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          </section>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* 7. CYNBIT AI STUDIO (LIVE SVG ARCHITECTURE + API PLAYGROUND — 5,6) */}
        {/* ------------------------------------------------------------------ */}
        {activePage === 'Cynbit AI Studio' && (
          <section className="py-14 px-4 sm:px-6 max-w-7xl mx-auto space-y-10">
            <div>
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#056368] dark:text-teal-400">
                SYSTEM TOPOLOGY & TELEMETRY
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold mt-1">
                Cynbit AI Studio & Enterprise Developer Playground
              </h1>
            </div>

            {/* Live Visual SVG System Architecture Diagram (Section 5) */}
            <div className={`p-6 sm:p-8 rounded-2xl border ${cardSurface}`}>
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-lg font-extrabold">Live Visual SVG System Architecture</h3>
                  <p className="text-xs opacity-75">
                    Toggle modules to inspect live topology routing ({activeStudioCount}/5 Active Modules)
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {[
                    ['edgeCdn', 'Edge CDN'],
                    ['apiGateway', 'API Gateway'],
                    ['aiCore', 'Cynbit AI Core'],
                    ['postgresRedis', 'Postgres + Redis'],
                    ['telemetry', 'Telemetry'],
                  ].map(([key, label]) => (
                    <button
                      key={key}
                      onClick={() => {
                        setStudioModules((prev) => ({ ...prev, [key]: !prev[key] }));
                        playChime(580);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold border ${
                        studioModules[key]
                          ? 'bg-[#056368] text-white border-[#056368]'
                          : subtleSurface
                      }`}
                    >
                      {studioModules[key] ? '✓ ' : '+ '}
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Connected SVG Topology */}
              <div className="overflow-x-auto">
                <svg viewBox="0 0 860 170" className="w-full min-w-[680px] h-44">
                  {/* Connection Lines */}
                  <line x1="165" y1="85" x2="235" y2="85" stroke="#056368" strokeWidth="3" strokeDasharray="6 4" />
                  <line x1="395" y1="85" x2="465" y2="85" stroke="#056368" strokeWidth="3" strokeDasharray="6 4" />
                  <line x1="635" y1="85" x2="700" y2="85" stroke="#056368" strokeWidth="3" strokeDasharray="6 4" />

                  {[
                    { x: 15, w: 150, title: 'Edge CDN', sub: '0.9s Global PoP', active: studioModules.edgeCdn },
                    { x: 235, w: 160, title: 'API Gateway', sub: 'Zero-Trust RBAC', active: studioModules.apiGateway },
                    { x: 465, w: 170, title: 'AI Core + PG/Redis', sub: 'Gemini + RLS Store', active: studioModules.aiCore || studioModules.postgresRedis },
                    { x: 700, w: 145, title: 'Telemetry', sub: '99.99% SLA Traces', active: studioModules.telemetry },
                  ].map((node) => (
                    <g key={node.title}>
                      <rect
                        x={node.x}
                        y="35"
                        width={node.w}
                        height="100"
                        rx="16"
                        fill={node.active ? '#056368' : '#1e293b'}
                        opacity={node.active ? 1 : 0.45}
                      />
                      <text
                        x={node.x + node.w / 2}
                        y="78"
                        textAnchor="middle"
                        fill="#ffffff"
                        fontSize="13"
                        fontWeight="bold"
                      >
                        {node.title}
                      </text>
                      <text
                        x={node.x + node.w / 2}
                        y="102"
                        textAnchor="middle"
                        fill="#99f6e4"
                        fontSize="11"
                        className="font-mono"
                      >
                        {node.sub}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
            </div>

            {/* Global Cloud Latency Monitor & Interactive REST API Playground (Section 6) */}
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Cloud Latency Monitor */}
              <div className={`p-6 rounded-2xl border ${cardSurface}`}>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      ● 99.99% OPERATIONAL
                    </span>
                    <h3 className="text-lg font-extrabold mt-0.5">Live Global Cloud Latency Monitor</h3>
                  </div>
                </div>

                {/* 24-Segment Uptime Bar */}
                <div className="grid grid-cols-24 gap-1 mb-6">
                  {Array.from({ length: 24 }, (_, i) => (
                    <div key={i} className="h-5 rounded-sm bg-emerald-500/85" title="100% Uptime Window" />
                  ))}
                </div>

                <div className="space-y-3">
                  {[
                    { region: 'Jaipur HQ Core (ap-south-1a)', ms: '12ms', load: '24%' },
                    { region: 'Mumbai Edge (ap-south-1b)', ms: '18ms', load: '31%' },
                    { region: 'Singapore Mesh (ap-southeast-1)', ms: '34ms', load: '19%' },
                    { region: 'Frankfurt EU (eu-central-1)', ms: '46ms', load: '22%' },
                  ].map((edge) => (
                    <div
                      key={edge.region}
                      className={`p-3 rounded-xl border flex items-center justify-between text-xs font-mono ${subtleSurface}`}
                    >
                      <span className="font-semibold">{edge.region}</span>
                      <div className="flex items-center gap-3">
                        <span className="opacity-70">Load {edge.load}</span>
                        <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold">
                          {edge.ms}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Interactive REST API Playground */}
              <div className={`p-6 rounded-2xl border ${cardSurface}`}>
                <span className="text-xs font-mono font-bold text-[#056368] dark:text-teal-400">
                  DEVELOPER SANDBOX
                </span>
                <h3 className="text-lg font-extrabold mt-0.5 mb-4">Interactive REST API Playground</h3>

                <div className="flex flex-col sm:flex-row gap-2">
                  <select
                    value={selectedEndpoint}
                    onChange={(e) => setSelectedEndpoint(e.target.value)}
                    className={`flex-1 px-3 py-2.5 rounded-xl border text-xs font-mono font-bold outline-none ${subtleSurface}`}
                  >
                    <option>POST /v1/revio/triage</option>
                    <option>GET /v1/tenantease/invoices</option>
                    <option>POST /v1/studio/agents</option>
                  </select>
                  <button
                    onClick={handleRunApiPlayground}
                    className="px-4 py-2.5 rounded-xl bg-[#056368] text-white text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <Play className="w-3.5 h-3.5" /> Send Request
                  </button>
                  <button
                    onClick={handleCopyCurl}
                    className={`px-3.5 py-2.5 rounded-xl border text-xs font-mono font-bold flex items-center justify-center gap-1.5 ${subtleSurface}`}
                  >
                    <Copy className="w-3.5 h-3.5" /> {copiedCurl ? 'Copied' : 'cURL'}
                  </button>
                </div>

                <pre className="mt-4 p-4 rounded-xl bg-slate-950 text-teal-300 text-xs font-mono overflow-x-auto min-h-[165px]">
                  {apiResponse
                    ? JSON.stringify(apiResponse, null, 2)
                    : '// Click "Send Request" to inspect live ap-south-1 response payload & trace ID'}
                </pre>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* ====================================================================== */}
      {/* FOOTER WITH SOCIAL BAR & CLI TRIGGER (SECTION 3 & SECTION 7)           */}
      {/* ====================================================================== */}
      <footer className={`mt-16 border-t py-10 px-4 sm:px-6 ${cardSurface}`}>
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="font-extrabold text-lg">
              CYNBIT <span className="text-[#056368] dark:text-teal-400">TECHNOLOGIES</span>
            </div>
            <div className="text-xs opacity-75 mt-1">
              Pratap Nagar HQ, Jaipur • Cloud Region ap-south-1 • ISO 9001:2015 & DPDP Compliant
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {[
              { label: 'LinkedIn', href: 'https://www.linkedin.com', icon: Linkedin },
              { label: 'Instagram', href: 'https://www.instagram.com', icon: Instagram },
              { label: 'Facebook', href: 'https://www.facebook.com', icon: Facebook },
              { label: 'X', href: 'https://x.com', icon: Twitter },
            ].map((soc) => {
              const Icon = soc.icon;
              return (
                <a
                  key={soc.label}
                  href={soc.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={soc.label}
                  className={`p-2 rounded-lg border hover:border-[#056368] ${subtleSurface}`}
                >
                  <Icon className="w-4 h-4" />
                </a>
              );
            })}

            <button
              onClick={() => setCliOpen(true)}
              className="px-3 py-2 rounded-lg bg-slate-900 text-teal-300 text-xs font-mono font-bold flex items-center gap-1.5"
            >
              <Terminal className="w-3.5 h-3.5" /> CLI (~)
            </button>
          </div>
        </div>
      </footer>

      {/* ====================================================================== */}
      {/* FLOATING CONTROLS: CIRCULAR SCROLL-TO-TOP & ARIA COPILOT               */}
      {/* ====================================================================== */}
      {/* Bottom-Left Circular Scroll-to-Top Progress Ring (Section 2) */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })}
        aria-label="Scroll to top"
        className="fixed bottom-5 left-5 z-40 w-12 h-12 rounded-full bg-[#056368] text-white shadow-lg flex items-center justify-center hover:scale-105 transition-transform"
      >
        <svg className="w-12 h-12 -rotate-90 absolute" viewBox="0 0 48 48">
          <circle cx="24" cy="24" r="20" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="3" />
          <circle
            cx="24"
            cy="24"
            r="20"
            fill="none"
            stroke="#5eead4"
            strokeWidth="3"
            strokeDasharray={125.6}
            strokeDashoffset={125.6 - (125.6 * scrollPct) / 100}
          />
        </svg>
        <ChevronUp className="w-5 h-5 relative z-10" />
      </button>

      {/* Bottom-Right Voice & Bilingual Aria AI Copilot Trigger (Sections 5 & 12) */}
      <button
        onClick={() => setAriaOpen((o) => !o)}
        className="fixed bottom-5 right-5 z-40 px-4 py-3 rounded-full bg-[#056368] hover:bg-[#044e52] text-white shadow-xl font-bold text-xs sm:text-sm flex items-center gap-2"
      >
        <Bot className="w-5 h-5 text-teal-200" />
        <span>Aria AI Copilot</span>
      </button>

      {/* ARIA AI COPILOT DRAWER */}
      {ariaOpen && (
        <div className={`fixed bottom-20 right-5 z-50 w-[92vw] max-w-md rounded-2xl border shadow-2xl overflow-hidden ${cardSurface}`}>
          <div className="bg-[#056368] text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-teal-200" />
              <div>
                <div className="font-bold text-sm">Aria AI Architect Copilot</div>
                <div className="text-[10px] font-mono text-teal-200">Voice + Bilingual Enabled</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {/* English / Hinglish Toggle (Section 12) */}
              <button
                onClick={() => setAriaLang((l) => (l === 'EN' ? 'Hinglish' : 'EN'))}
                className="px-2 py-0.5 rounded bg-white/15 text-[11px] font-mono font-bold"
              >
                {ariaLang}
              </button>
              <button onClick={() => setAriaOpen(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="p-4 h-72 overflow-y-auto space-y-3 text-xs sm:text-sm">
            {ariaMessages.map((m, i) => (
              <div
                key={i}
                className={`p-3 rounded-xl max-w-[88%] ${
                  m.role === 'user'
                    ? 'ml-auto bg-[#056368] text-white'
                    : subtleSurface
                }`}
              >
                {m.text}
              </div>
            ))}
            {ariaLoading && <div className="text-xs font-mono opacity-65">Aria is thinking...</div>}
          </div>

          <div className="p-3 border-t border-teal-900/10 flex items-center gap-2">
            <button
              onClick={startVoiceInput}
              title="Voice Input"
              className={`p-2 rounded-xl border ${
                ariaListening ? 'bg-rose-500 text-white' : subtleSurface
              }`}
            >
              <Mic className="w-4 h-4" />
            </button>
            <input
              type="text"
              placeholder={ariaLang === 'Hinglish' ? 'Cynbit ya BitElevate ke baare mein poochein...' : 'Ask Aria anything...'}
              value={ariaInput}
              onChange={(e) => setAriaInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendAria()}
              className={`flex-1 px-3 py-2 rounded-xl border text-xs outline-none ${subtleSurface}`}
            />
            <button
              onClick={() => handleSendAria()}
              className="p-2 rounded-xl bg-[#056368] text-white"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ====================================================================== */}
      {/* MODALS & DRAWERS (ALL CLOSED ON ESC — SECTION 1)                       */}
      {/* ====================================================================== */}

      {/* 1. CMD/CTRL + K COMMAND PALETTE */}
      {cmdOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-20 px-4">
          <div className={`w-full max-w-lg rounded-2xl border shadow-2xl overflow-hidden ${cardSurface}`}>
            <div className="p-3.5 border-b border-teal-900/10 flex items-center gap-2.5">
              <Search className="w-4 h-4 text-[#056368]" />
              <input
                autoFocus
                type="text"
                placeholder="Jump to page or launch Aria, API Inspector, CLI..."
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                className="flex-1 bg-transparent text-sm outline-none"
              />
              <button onClick={() => setCmdOpen(false)} className="text-xs font-mono opacity-60">
                ESC
              </button>
            </div>
            <div className="p-2 max-h-80 overflow-y-auto space-y-1">
              {[
                ...navItems.map((p) => ({
                  label: `Navigate: ${p}`,
                  action: () => setActivePage(p),
                })),
                { label: 'Tool: Open Aria AI Copilot', action: () => setAriaOpen(true) },
                { label: 'Tool: Launch Cynbit Architect CLI (~)', action: () => setCliOpen(true) },
                { label: 'Tool: Open API Inspector Playground', action: () => setActivePage('Cynbit AI Studio') },
                { label: 'Trust: ISO 9001 & DPDP Compliance Center', action: () => setTrustModalOpen(true) },
              ]
                .filter((item) => item.label.toLowerCase().includes(cmdQuery.toLowerCase()))
                .map((item) => (
                  <button
                    key={item.label}
                    onClick={() => {
                      item.action();
                      setCmdOpen(false);
                      setCmdQuery('');
                      playChime(620);
                    }}
                    className="w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold hover:bg-[#056368] hover:text-white flex items-center justify-between"
                  >
                    <span>{item.label}</span>
                    <ChevronRight className="w-4 h-4 opacity-60" />
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. SINGLE CLEAN BLOG READER MODAL WITH PROGRESS BAR & SHARE (SECTIONS 1 & 3) */}
      {activeBlog && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`w-full max-w-2xl rounded-2xl border shadow-2xl overflow-hidden ${cardSurface}`}>
            {/* Live Scroll Reading Progress Bar */}
            <div className="w-full h-1.5 bg-teal-950/15">
              <div
                style={{ width: `${blogProgress}%` }}
                className="h-full bg-[#056368] transition-all"
              />
            </div>
            <div className="p-5 border-b border-teal-900/10 flex items-center justify-between gap-3">
              <span className="text-xs font-mono font-bold text-[#056368] dark:text-teal-300">
                {activeBlog.tag} • {activeBlog.readTime}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(window.location.href);
                    setCopiedBlogLink(true);
                    setTimeout(() => setCopiedBlogLink(false), 1800);
                  }}
                  className={`px-3 py-1 rounded-lg border text-xs font-mono flex items-center gap-1 ${subtleSurface}`}
                >
                  <Share2 className="w-3.5 h-3.5" /> {copiedBlogLink ? 'Link Copied' : 'Share'}
                </button>
                <button onClick={() => setActiveBlog(null)} className="p-1.5 rounded-lg hover:bg-black/10">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div
              ref={blogScrollRef}
              onScroll={(e) => {
                const el = e.currentTarget;
                const max = el.scrollHeight - el.clientHeight;
                setBlogProgress(max > 0 ? Math.min(100, Math.round((el.scrollTop / max) * 100)) : 100);
              }}
              className="p-6 max-h-[70vh] overflow-y-auto space-y-4"
            >
              <h2 className="text-2xl font-extrabold">{activeBlog.title}</h2>
              {activeBlog.body.map((para, idx) => (
                <p key={idx} className="text-sm sm:text-base leading-relaxed opacity-85">
                  {para}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 3. CASE STUDY DETAIL & INTERACTIVE ROI SIMULATOR MODAL (SECTION 12) */}
      {activeCaseStudy && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`w-full max-w-xl rounded-2xl border p-6 shadow-2xl ${cardSurface}`}>
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-mono font-bold text-[#056368] dark:text-teal-300">
                  {activeCaseStudy.category}
                </span>
                <h2 className="text-2xl font-extrabold mt-1">{activeCaseStudy.title}</h2>
              </div>
              <button onClick={() => setActiveCaseStudy(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm opacity-85 mt-3">{activeCaseStudy.summary}</p>

            {/* Interactive ROI Simulator */}
            <div className={`mt-5 p-4 rounded-xl border ${subtleSurface}`}>
              <div className="flex justify-between text-xs font-mono font-bold mb-2">
                <span>Monthly Operations Volume:</span>
                <span>{formatPrice(roiMonthlyOps)}/mo</span>
              </div>
              <input
                type="range"
                min="50000"
                max="2000000"
                step="50000"
                value={roiMonthlyOps}
                onChange={(e) => setRoiMonthlyOps(Number(e.target.value))}
                className="w-full accent-[#056368]"
              />
              <div className="mt-3 pt-3 border-t border-teal-900/10 flex items-center justify-between">
                <span className="text-xs font-mono">Projected Annual Value ({activeCaseStudy.multiplier}x):</span>
                <span className="text-lg font-extrabold font-mono text-[#056368] dark:text-teal-300">
                  {formatPrice(roiMonthlyOps * 12 * (activeCaseStudy.multiplier - 1))}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. BITELEVATE FULL 60-DAY SYLLABUS MODAL (SECTION 3) */}
      {syllabusModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`w-full max-w-2xl rounded-2xl border p-6 shadow-2xl ${cardSurface}`}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-extrabold">BitElevate — Full 60-Day Engineering Syllabus</h2>
              <button onClick={() => setSyllabusModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              {BITELEVATE_SYLLABUS.map((item) => (
                <div key={item.week} className={`p-4 rounded-xl border ${subtleSurface}`}>
                  <div className="text-xs font-mono font-bold text-[#056368] dark:text-teal-300">
                    {item.week}
                  </div>
                  <div className="font-bold text-sm mt-0.5">{item.title}</div>
                  <div className="text-xs opacity-80 mt-1">{item.topics}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 5. HIDDEN DEVELOPER CLI TERMINAL (~ KEY OR FOOTER — SECTION 7) */}
      {cliOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-slate-950 text-teal-300 border border-teal-700/60 shadow-2xl overflow-hidden font-mono">
            <div className="px-4 py-2.5 bg-slate-900 border-b border-teal-800/50 flex items-center justify-between text-xs">
              <span className="font-bold">CYNBIT ARCHITECT CLI (ap-south-1)</span>
              <button onClick={() => setCliOpen(false)} className="text-slate-400 hover:text-white">
                ESC
              </button>
            </div>
            <div className="p-4 h-64 overflow-y-auto space-y-1.5 text-xs">
              {cliHistory.map((line, i) => (
                <div key={i} className={line.startsWith('$') ? 'text-white font-bold' : 'text-teal-300'}>
                  {line}
                </div>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runCliCommand(cliInput);
              }}
              className="p-3 border-t border-teal-800/50 flex items-center gap-2 text-xs"
            >
              <span className="text-emerald-400">$</span>
              <input
                autoFocus
                type="text"
                placeholder="Type help, cynbit --stack, ping jaipur, bitelevate --tracks, team --founders..."
                value={cliInput}
                onChange={(e) => setCliInput(e.target.value)}
                className="flex-1 bg-transparent text-white outline-none"
              />
            </form>
          </div>
        </div>
      )}

      {/* 6. SECURITY & COMPLIANCE TRUST CENTER MODAL (SECTION 9) */}
      {trustModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`w-full max-w-xl rounded-2xl border p-6 shadow-2xl ${cardSurface}`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 font-extrabold text-lg">
                <ShieldCheck className="w-5 h-5 text-[#056368]" /> Security & Compliance Trust Center
              </div>
              <button onClick={() => setTrustModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              {[
                { title: 'ISO 9001:2015 Certified', desc: 'Audited software engineering lifecycle, QA gates, and release governance.' },
                { title: 'SOC2-Aligned Controls', desc: 'Least-privilege IAM, encrypted secrets rotation, and continuous audit logging.' },
                { title: 'DPDP Act (India) Ready', desc: 'Strict Indian data residency on ap-south-1 with consent-scoped telemetry.' },
                { title: 'Zero-Trust Cloud Mesh', desc: 'mTLS service authentication, PostgreSQL RLS, and automated WAF rules.' },
              ].map((item) => (
                <div key={item.title} className={`p-4 rounded-xl border ${subtleSurface}`}>
                  <div className="font-bold text-sm text-[#056368] dark:text-teal-300">{item.title}</div>
                  <div className="opacity-80 mt-1">{item.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 7. SAVED BOOKMARKS & SHORTLIST DRAWER (SECTION 12) */}
      {shortlistOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex justify-end">
          <div className={`w-full max-w-sm h-full p-6 border-l shadow-2xl flex flex-col justify-between ${cardSurface}`}>
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-teal-900/10">
                <h3 className="font-extrabold text-lg">My Shortlist ({bookmarks.length})</h3>
                <button onClick={() => setShortlistOpen(false)}>
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="mt-4 space-y-2.5">
                {bookmarks.length === 0 && (
                  <p className="text-xs opacity-70">No bookmarked case studies or articles yet.</p>
                )}
                {bookmarks.map((id) => {
                  const cs = ALL_CASE_STUDIES.find((c) => c.id === id);
                  const bl = BLOG_POSTS.find((b) => b.id === id);
                  const item = cs || bl;
                  if (!item) return null;
                  return (
                    <div key={id} className={`p-3 rounded-xl border flex items-center justify-between text-xs ${subtleSurface}`}>
                      <span className="font-bold truncate pr-2">{item.title}</span>
                      <button
                        onClick={() => toggleBookmark(id)}
                        className="text-rose-500 font-mono shrink-0"
                      >
                        Remove
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 8. INSTANT 15-MIN VOICE CALLBACK MODAL (SECTION 4) */}
      {callbackModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${cardSurface}`}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-extrabold text-lg">Instant 15-Min Voice Callback</h3>
              <button onClick={() => setCallbackModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs opacity-80 mb-4">
              Connect directly with a Solutions Architect at Jaipur HQ (ap-south-1) within 15 minutes.
            </p>
            <input
              type="tel"
              placeholder="+91 98XXX XXXXX"
              value={callbackPhone}
              onChange={(e) => setCallbackPhone(e.target.value)}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none mb-3 ${subtleSurface}`}
            />
            <button
              onClick={() => {
                setCallbackConfirmed(true);
                playChime(720);
              }}
              className="w-full py-2.5 rounded-xl bg-[#056368] text-white font-bold text-xs"
            >
              Trigger Priority Callback
            </button>
            {callbackConfirmed && (
              <div className="mt-3 p-3 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-mono">
                Callback queued for {callbackPhone || 'your number'}. Jaipur Desk alerted!
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

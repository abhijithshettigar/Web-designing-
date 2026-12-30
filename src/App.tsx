import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Bot,
  Box,
  CircuitBoard,
  Code2,
  Compass,
  Cpu,
  Globe,
  Layers,
  Lightbulb,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Moon,
  Phone,
  Play,
  Rocket,
  Settings2,
  ShieldCheck,
  Sparkles,
  Sun,
  Wifi,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { AqvornLogo } from './components/AqvornLogo';
import { RobotHeroCanvas } from './components/RobotHeroCanvas';
import { ProcessorChipCanvas } from './components/ProcessorChipCanvas';
import { LocationMap } from './components/LocationMap';
import { ProjectVisual } from './components/ProjectVisual';
import { ProjectModal, ServiceModal, WatchDemoModal } from './components/Modals';
import {
  COMPANY,
  PROCESS_STAGES,
  PROJECT_CATEGORIES,
  PROJECTS,
  SERVICES,
  WHY_AQVORN,
  buildMailtoEnquiryUrl,
  buildWhatsAppEnquiryUrl,
  type ProjectCategory,
  type ProjectItem,
  type ServiceItem,
} from './data/aqvornData';

const NAV_LINKS = [
  { id: 'home', label: 'HOME', href: '#home' },
  { id: 'about', label: 'ABOUT', href: '#about' },
  { id: 'services', label: 'SERVICES', href: '#services' },
  { id: 'projects', label: 'PROJECTS', href: '#projects' },
  { id: 'innovation', label: 'INNOVATION', href: '#innovation' },
  { id: 'contact', label: 'CONTACT', href: '#contact' },
];

const LAB_HOTSPOTS = [
  {
    id: 'robotics-bay',
    title: 'Robotics Bench',
    desc: 'Kinematic prototyping, actuator housings, and multi-axis arm control experiments.',
    x: '27%',
    y: '58%',
  },
  {
    id: 'holo-console',
    title: 'Holographic Interface',
    desc: 'Real-time 3D visualization, digital twins, and schematic review terminals.',
    x: '50%',
    y: '38%',
  },
  {
    id: 'electronics-cell',
    title: 'Embedded Cell',
    desc: 'Microcontroller bring-up, sensor validation, and wireless IoT link testing.',
    x: '73%',
    y: '56%',
  },
];

function ServiceIcon({ iconKey }: { iconKey: ServiceItem['iconKey'] }) {
  const cls = 'w-6 h-6 text-sky-600 dark:text-cyan-400';
  switch (iconKey) {
    case 'web':
      return <Globe className={cls} />;
    case 'ai':
      return <Sparkles className={cls} />;
    case 'software':
      return <Code2 className={cls} />;
    case 'robotics':
      return <Bot className={cls} />;
    case 'iot':
      return <Wifi className={cls} />;
    case 'embedded':
      return <Cpu className={cls} />;
    case 'electronics':
      return <CircuitBoard className={cls} />;
    case 'spatial':
      return <Box className={cls} />;
  }
}

const PROCESS_ICONS = [Compass, Layers, Wrench, Zap, Rocket];

function useCountUp(target: number, active: boolean, duration = 1100) {
  const [val, setVal] = useState(active ? target : 0);
  useEffect(() => {
    if (!active) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(Math.round(eased * target));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, active, duration]);
  return val;
}

export default function App() {
  const [isDark, setIsDark] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState('home');
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>('All');
  const [activeService, setActiveService] = useState<ServiceItem | null>(null);
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [demoOpen, setDemoOpen] = useState(false);
  const [activeHotspot, setActiveHotspot] = useState(LAB_HOTSPOTS[1]);
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  // About stats reveal
  const statsRef = useRef<HTMLDivElement | null>(null);
  const [statsVisible, setStatsVisible] = useState(false);
  const domainCount = useCountUp(8, statsVisible, 900);
  const drivePercent = useCountUp(100, statsVisible, 1200);

  // Parallax offset for Innovation Lab
  const labContainerRef = useRef<HTMLDivElement | null>(null);
  const [labOffset, setLabOffset] = useState({ x: 0, y: 0 });

  // Enquiry Form state
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    phone: '',
    service: 'Web Development',
    message: '',
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [formNotice, setFormNotice] = useState<string | null>(null);
  const [labImgFailed, setLabImgFailed] = useState(false);

  // Listen to Google Maps quota events
  useEffect(() => {
    const onQuota = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  // Respect system prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Sync dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [isDark]);

  // Active nav tracking on scroll
  useEffect(() => {
    const sections = NAV_LINKS.map((link) => document.getElementById(link.id)).filter(
      (el): el is HTMLElement => Boolean(el),
    );
    if (!sections.length || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveNav(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -50% 0px', threshold: [0.1, 0.3, 0.6] },
    );
    sections.forEach((sec) => obs.observe(sec));
    return () => obs.disconnect();
  }, []);

  // About stats count-up trigger
  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setStatsVisible(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setStatsVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const filteredProjects =
    selectedCategory === 'All'
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === selectedCategory);

  const handleJumpToEnquiry = (serviceTitle: string) => {
    setFormState((prev) => ({ ...prev, service: serviceTitle }));
    setFormNotice(`Selected "${serviceTitle}" — complete your details below to send via WhatsApp or Email.`);
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  const validateEnquiry = () => {
    if (!formState.name.trim()) {
      setFormError('Please enter your full name.');
      return false;
    }
    if (!formState.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formState.email.trim())) {
      setFormError('Please enter a valid email address.');
      return false;
    }
    if (!formState.message.trim()) {
      setFormError('Please share a brief description of your project or idea.');
      return false;
    }
    setFormError(null);
    return true;
  };

  const handleSendWhatsApp = () => {
    if (!validateEnquiry()) return;
    const url = buildWhatsAppEnquiryUrl(formState);
    setFormNotice('WhatsApp enquiry link prepared — opening your prefilled message to +91 8197208381.');
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.click();
  };

  const handleSendEmail = () => {
    if (!validateEnquiry()) return;
    const url = buildMailtoEnquiryUrl(formState);
    setFormNotice(`Email enquiry prepared for ${COMPANY.email}. Your default mail client will open.`);
    window.location.href = url;
  };

  const handleLabMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !labContainerRef.current) return;
    const rect = labContainerRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setLabOffset({ x: nx * -16, y: ny * -12 });
  };

  return (
    <div className="min-h-screen bg-[#f3f6fb] dark:bg-[#04070f] text-slate-900 dark:text-slate-100 transition-colors duration-200 overflow-x-clip">
      {/* Google Maps Quota Banner (Case A Demo/GHP Key Defense) */}
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-[60] shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Fixed Navigation Header */}
      <header
        className="fixed top-0 left-0 right-0 z-40 border-b border-slate-200/80 dark:border-cyan-400/15 transition-colors"
        style={{
          backgroundColor: isDark ? 'rgba(4, 7, 15, 0.88)' : 'rgba(243, 246, 251, 0.9)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left: Futuristic Geometric A Logo + Single-Line Wordmark */}
          <a
            href="#home"
            className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-cyan-400 rounded"
            aria-label="AQVORN Home"
          >
            <AqvornLogo className="w-8 h-8" glow={isDark} />
            <span className="font-display text-xl font-bold tracking-[0.12em] text-slate-900 dark:text-white">
              AQVORN
            </span>
          </a>

          {/* Center: Single-line navigation links */}
          <nav className="hidden lg:flex items-center gap-6 text-xs font-medium tracking-[0.12em]">
            {NAV_LINKS.map((link) => {
              const active = activeNav === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'text-sky-600 dark:text-cyan-400'
                      : 'text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {link.label}
                  <span
                    className={`absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-sky-600 dark:bg-cyan-400 transition-transform origin-left duration-200 ${
                      active ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          {/* Right: Theme switch + Primary CTA + Mobile Hamburger */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-300 dark:border-cyan-400/25 text-slate-700 dark:text-cyan-300 hover:border-sky-500 dark:hover:border-cyan-400 transition-colors focus-visible:outline-2 focus-visible:outline-cyan-400"
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Light mode' : 'Dark mode'}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <a
              href="#contact"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold tracking-wider rounded-lg bg-sky-600 hover:bg-sky-500 dark:bg-cyan-500 dark:hover:bg-cyan-400 text-white dark:text-slate-950 transition-colors whitespace-nowrap shrink-0"
            >
              START A PROJECT
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-300 dark:border-cyan-400/25 text-slate-700 dark:text-slate-200"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 dark:border-cyan-400/15 bg-white dark:bg-[#050c1a] px-4 py-4 space-y-2 shadow-xl">
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2.5 rounded-lg text-sm font-medium tracking-wider transition-colors ${
                  activeNav === link.id
                    ? 'bg-sky-50 text-sky-700 dark:bg-cyan-500/15 dark:text-cyan-300'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
              >
                {link.label}
              </a>
            ))}
            <div className="pt-2 flex flex-col gap-2">
              <a
                href="#contact"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-sky-600 dark:bg-cyan-500 text-white dark:text-slate-950"
              >
                START A PROJECT
              </a>
              <button
                type="button"
                onClick={() => setReducedMotion((r) => !r)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300"
              >
                <Settings2 className="w-3.5 h-3.5" />
                {reducedMotion ? 'Enable Full Motion' : 'Reduce Animations'}
              </button>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* ─── HERO SECTION ─────────────────────────────────────────────────── */}
        <section
          id="home"
          className="relative pt-24 pb-12 lg:pt-28 lg:pb-16 overflow-hidden border-b border-slate-200 dark:border-cyan-400/10"
        >
          {/* Futuristic dark laboratory grid backdrop */}
          <div className="absolute inset-0 light-grid-bg dark:aq-grid-bg pointer-events-none" />
          <div className="absolute -top-24 right-0 w-[640px] h-[640px] rounded-full bg-blue-500/10 dark:bg-cyan-500/10 blur-[110px] pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-[420px] h-[420px] rounded-full bg-sky-400/10 dark:bg-blue-600/15 blur-[100px] pointer-events-none" />

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
              {/* Left Copy Column */}
              <div className="lg:col-span-5 text-left space-y-6">
                <div className="space-y-2">
                  <p className="font-mono-tech text-xs sm:text-sm tracking-[0.22em] text-sky-600 dark:text-cyan-400">
                    TECHNOLOGY &amp; INNOVATION
                  </p>
                  <p className="font-display text-lg sm:text-xl font-semibold tracking-[0.18em] text-slate-800 dark:text-slate-200">
                    AQVORN
                  </p>
                </div>

                <h1
                  className="font-display font-bold leading-[1.02] tracking-tight text-slate-900 dark:text-white aq-glow-text"
                  style={{ fontSize: 'clamp(2.65rem, 5.2vw, 4.5rem)', textWrap: 'balance' }}
                >
                  Beyond
                  <br />
                  <span className="bg-gradient-to-r from-sky-600 via-cyan-500 to-blue-600 dark:from-white dark:via-cyan-200 dark:to-sky-400 bg-clip-text text-transparent">
                    the Ordinary.
                  </span>
                </h1>

                <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-md leading-relaxed">
                  Technology that transforms ideas into reality. Engineering intelligent solutions across AI, robotics, electronics, IoT, embedded systems, and 3D digital experiences.
                </p>

                <div className="flex flex-wrap items-center gap-3.5 pt-1">
                  <a
                    href="#projects"
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-lg bg-sky-600 hover:bg-sky-500 dark:bg-cyan-500 dark:hover:bg-cyan-400 text-white dark:text-slate-950 transition-colors shadow-lg shadow-sky-600/20 dark:shadow-cyan-500/25 whitespace-nowrap shrink-0"
                  >
                    Explore Our Innovations
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setDemoOpen(true)}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold rounded-lg border border-slate-300 dark:border-cyan-400/35 text-slate-800 dark:text-slate-100 hover:border-sky-600 dark:hover:border-cyan-300 hover:bg-sky-500/5 dark:hover:bg-cyan-400/10 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Play className="w-4 h-4 text-sky-600 dark:text-cyan-400" />
                    Watch Demo
                  </button>
                </div>

                {/* Quiet inline metadata & motion accessibility switch */}
                <div className="pt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>{COMPANY.tagline}</span>
                  <span aria-hidden="true">·</span>
                  <span>{COMPANY.shortLocation}</span>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => setReducedMotion((r) => !r)}
                    className="hover:text-sky-600 dark:hover:text-cyan-300 underline-offset-4 hover:underline transition-colors"
                  >
                    {reducedMotion ? 'Motion: Reduced' : 'Motion: Standard'}
                  </button>
                </div>
              </div>

              {/* Right 3D Humanoid Robot Stage */}
              <div className="lg:col-span-7 relative">
                <RobotHeroCanvas reducedMotion={reducedMotion} />
              </div>
            </div>
          </div>
        </section>

        {/* ─── ABOUT AQVORN + STATS ─────────────────────────────────────────── */}
        <section id="about" className="relative py-20 lg:py-24 border-b border-slate-200 dark:border-cyan-400/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left Narrative */}
              <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
                <p className="font-mono-tech text-xs tracking-[0.2em] text-sky-600 dark:text-cyan-400">
                  About AQVORN
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white leading-tight">
                  Engineering Innovation for a Smarter Tomorrow.
                </h2>
                <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                  AQVORN is a technology and electronics innovation company building intelligent solutions in software, AI, robotics, hardware, and emerging technologies.
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-xl">
                  Operating from {COMPANY.location}, we bring multi-disciplinary engineering together to turn focused concepts into practical, future-ready systems.
                </p>
              </div>

              {/* Right 3 Animated Statistics */}
              <div ref={statsRef} className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="aq-glass-card rounded-xl p-6 flex flex-col justify-center">
                  <span className="font-display text-4xl font-bold text-sky-600 dark:text-cyan-400 font-mono-tech">
                    {domainCount}+
                  </span>
                  <span className="text-sm font-medium text-slate-800 dark:text-slate-100 mt-1">
                    Technology Domains
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Software, AI, robotics, IoT &amp; electronics
                  </span>
                </div>

                <div className="aq-glass-card rounded-xl p-6 flex flex-col justify-center">
                  <span className="font-display text-4xl font-bold text-sky-600 dark:text-cyan-400 font-mono-tech">
                    {drivePercent}%
                  </span>
                  <span className="text-sm font-medium text-slate-800 dark:text-slate-100 mt-1">
                    Innovation Driven
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Built from first principles
                  </span>
                </div>

                <div className="aq-glass-card rounded-xl p-6 flex flex-col justify-center">
                  <span className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white leading-tight">
                    Future Ready
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                    Modular systems prepared to scale
                  </span>
                </div>
              </div>
            </div>

            {/* Dedicated Founder Section */}
            <div className="mt-16 pt-16 border-t border-slate-200 dark:border-slate-800/80">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                <div className="lg:col-span-4 space-y-4">
                  <p className="font-mono-tech text-xs tracking-[0.2em] text-sky-600 dark:text-cyan-400">
                    Founder &amp; Vision
                  </p>
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-xl border border-sky-500/30 dark:border-cyan-400/35 bg-sky-500/10 dark:bg-cyan-500/10 flex items-center justify-center shrink-0">
                      <AqvornLogo className="w-8 h-8" glow={isDark} />
                    </div>
                    <div>
                      <h3 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight leading-tight">
                        {COMPANY.founder}
                      </h3>
                      <p className="text-xs sm:text-sm text-sky-700 dark:text-cyan-300 mt-0.5 font-medium">
                        {COMPANY.founderTitle}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-sky-600 dark:text-cyan-400 shrink-0" />
                    <span>{COMPANY.location}</span>
                  </p>
                </div>

                <div className="lg:col-span-8 space-y-5">
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                    I founded AQVORN with a straightforward conviction: meaningful technology emerges when software precision, applied intelligence, robotics, and custom electronics are engineered together under one roof rather than in isolated silos.
                  </p>

                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                    Our vision is to build thoughtful, practical systems that transform promising ideas into dependable digital and hardware realities—focusing on clean engineering, continuous experimentation, and direct collaboration with the people we build for.
                  </p>

                  <div className="pt-2 flex flex-wrap items-center gap-6 text-sm text-slate-700 dark:text-slate-300">
                    <a
                      href={`mailto:${COMPANY.email}`}
                      className="inline-flex items-center gap-2 hover:text-sky-600 dark:hover:text-cyan-400 transition-colors"
                    >
                      <Mail className="w-4 h-4 text-sky-600 dark:text-cyan-400" />
                      {COMPANY.email}
                    </a>
                    <a
                      href={`tel:${COMPANY.phoneDisplay.replace(/\s+/g, '')}`}
                      className="inline-flex items-center gap-2 hover:text-sky-600 dark:hover:text-cyan-400 transition-colors"
                    >
                      <Phone className="w-4 h-4 text-sky-600 dark:text-cyan-400" />
                      {COMPANY.phoneDisplay}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── TECHNOLOGY SERVICES + FLOATING 3D PROCESSOR CHIP ─────────────── */}
        <section id="services" className="relative py-20 lg:py-24 border-b border-slate-200 dark:border-cyan-400/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
              <div className="space-y-2">
                <p className="font-mono-tech text-xs tracking-[0.2em] text-sky-600 dark:text-cyan-400">
                  What We Do
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
                  Our Technology Solutions
                </h2>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md">
                Eight interconnected engineering disciplines designed to carry ambitious ideas from early prototype to deployed reality.
              </p>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
              {/* 8 Interactive Service Cards */}
              <div className="xl:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {SERVICES.map((service) => (
                  <article
                    key={service.id}
                    className="aq-glass-card rounded-xl p-6 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 group"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-11 h-11 rounded-lg bg-sky-500/10 dark:bg-cyan-500/10 border border-sky-500/20 dark:border-cyan-400/25 flex items-center justify-center">
                          <ServiceIcon iconKey={service.iconKey} />
                        </div>
                        <span className="font-mono-tech text-xs text-slate-400 dark:text-slate-500">
                          {service.number}
                        </span>
                      </div>

                      <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-2">
                        {service.title}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {service.shortDesc}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveService(service)}
                      className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 dark:text-cyan-400 hover:gap-2.5 transition-all self-start focus-visible:outline-2 focus-visible:outline-cyan-400 rounded"
                    >
                      Learn More
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </article>
                ))}
              </div>

              {/* Right Floating 3D AQVORN Processor Chip */}
              <div className="xl:col-span-4 xl:sticky xl:top-24 space-y-4">
                <ProcessorChipCanvas reducedMotion={reducedMotion} />
                <div className="px-1 space-y-1.5">
                  <p className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    Unified Hardware &amp; Software Core
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Move your pointer across the screen to tilt the live 3D AQVORN processor architecture rendered procedurally in WebGL.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── PROJECT PORTFOLIO (CONCEPT DEMONSTRATIONS) ────────────────────── */}
        <section id="projects" className="relative py-20 lg:py-24 border-b border-slate-200 dark:border-cyan-400/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div className="space-y-2">
                <p className="font-mono-tech text-xs tracking-[0.2em] text-sky-600 dark:text-cyan-400">
                  Our Projects
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
                  Turning Ideas Into Reality.
                </h2>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
                All showcase entries below are labeled as concept demonstrations exploring AQVORN&apos;s engineering domains.
              </p>
            </div>

            {/* Category Filter Controls */}
            <div className="flex flex-wrap items-center gap-1.5 mb-8 p-1.5 rounded-lg bg-slate-200/70 dark:bg-[#081224] border border-slate-300/60 dark:border-cyan-400/15 w-fit">
              {PROJECT_CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white dark:bg-cyan-500 text-slate-900 dark:text-slate-950 shadow-sm'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map((project) => (
                <article
                  key={project.id}
                  className="aq-glass-card rounded-xl overflow-hidden flex flex-col group transition-all duration-200 hover:-translate-y-0.5"
                >
                  <div className="relative aspect-[16/10] w-full bg-slate-950 overflow-hidden">
                    <ProjectVisual project={project} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-cyan-300/80 mb-2">
                        <span>{project.category}</span>
                        <span aria-hidden="true" className="mx-1.5">·</span>
                        <span>Concept</span>
                      </p>
                      <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-white mb-2">
                        {project.title}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {project.shortDesc}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveProject(project)}
                      className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 dark:text-cyan-400 hover:gap-2.5 transition-all self-start focus-visible:outline-2 focus-visible:outline-cyan-400 rounded"
                    >
                      View Project
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ─── INNOVATION LAB ───────────────────────────────────────────────── */}
        <section id="innovation" className="relative py-20 lg:py-24 border-b border-slate-200 dark:border-cyan-400/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-10 space-y-2">
              <p className="font-mono-tech text-xs tracking-[0.2em] text-sky-600 dark:text-cyan-400">
                Innovation Lab
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
                Explore. Experiment. Innovate.
              </h2>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                Step into our innovation lab, where robotic arms, electronic components, holographic interfaces, and engineering workstations converge to shape next-generation prototypes.
              </p>
            </div>

            <div
              ref={labContainerRef}
              onMouseMove={handleLabMouseMove}
              onMouseLeave={() => setLabOffset({ x: 0, y: 0 })}
              className="relative aspect-[16/9] min-h-[300px] rounded-xl overflow-hidden aq-glass-card"
            >
              {labImgFailed ? (
                <div className="w-full h-full flex items-center justify-center bg-[#060f22] text-white">
                  <Lightbulb className="w-12 h-12 text-cyan-400 mr-3" />
                  <span className="font-display text-xl">AQVORN Robotics Innovation Lab</span>
                </div>
              ) : (
                <img
                  src={COMPANY.labImage}
                  alt="AQVORN robotics innovation laboratory featuring robotic arms and holographic interfaces"
                  referrerPolicy="no-referrer"
                  onError={() => setLabImgFailed(true)}
                  className="w-full h-full object-cover scale-105 transition-transform duration-300 ease-out"
                  style={{
                    transform: `scale(1.06) translate3d(${labOffset.x}px, ${labOffset.y}px, 0)`,
                  }}
                  loading="lazy"
                />
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-[#04070f]/90 via-transparent to-[#04070f]/25 pointer-events-none" />

              {/* Interactive discipline hotspot selector buttons */}
              {LAB_HOTSPOTS.map((spot) => {
                const selected = activeHotspot.id === spot.id;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => setActiveHotspot(spot)}
                    style={{ left: spot.x, top: spot.y }}
                    className={`hidden sm:flex absolute -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full items-center justify-center border transition-all focus-visible:outline-2 focus-visible:outline-cyan-400 ${
                      selected
                        ? 'bg-cyan-400 text-slate-950 border-white scale-110 shadow-lg shadow-cyan-400/50'
                        : 'bg-[#050e20]/85 text-cyan-300 border-cyan-400/60 hover:bg-cyan-500/30'
                    }`}
                    aria-label={`Inspect ${spot.title}`}
                  >
                    <Lightbulb className="w-4 h-4" />
                  </button>
                );
              })}

              {/* Active Hotspot Caption */}
              <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-auto sm:max-w-md rounded-lg border border-cyan-400/30 bg-[#050c1b]/90 p-4 text-white">
                <p className="font-mono-tech text-[11px] text-cyan-300 uppercase tracking-wider">
                  {activeHotspot.title}
                </p>
                <p className="text-xs sm:text-sm text-slate-200 mt-1 leading-relaxed">
                  {activeHotspot.desc}
                </p>
                <div className="mt-3 flex sm:hidden flex-wrap gap-2">
                  {LAB_HOTSPOTS.map((spot) => (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={() => setActiveHotspot(spot)}
                      className={`px-2.5 py-1 text-[11px] rounded border ${
                        activeHotspot.id === spot.id
                          ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-semibold'
                          : 'border-slate-600 text-slate-300'
                      }`}
                    >
                      {spot.title}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── OUR DEVELOPMENT PROCESS ──────────────────────────────────────── */}
        <section className="relative py-20 lg:py-24 border-b border-slate-200 dark:border-cyan-400/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-14 space-y-2">
              <p className="font-mono-tech text-xs tracking-[0.2em] text-sky-600 dark:text-cyan-400">
                How We Work
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
                Our Development Process
              </h2>
            </div>

            <div className="relative grid grid-cols-1 md:grid-cols-5 gap-6 md:gap-4">
              {/* Connecting line on desktop */}
              <div
                className="hidden md:block absolute top-8 left-[10%] right-[10%] h-[2px] bg-gradient-to-r from-sky-500/20 via-cyan-400/60 to-sky-500/20 pointer-events-none"
                aria-hidden="true"
              />

              {PROCESS_STAGES.map((stage, idx) => {
                const Icon = PROCESS_ICONS[idx];
                return (
                  <div key={stage.step} className="relative flex flex-col items-center text-center">
                    <div className="relative z-10 w-16 h-16 rounded-full border border-sky-500/40 dark:border-cyan-400/50 bg-white dark:bg-[#071326] flex items-center justify-center shadow-lg shadow-sky-500/10 dark:shadow-cyan-500/15 mb-5">
                      <Icon className="w-6 h-6 text-sky-600 dark:text-cyan-400" />
                    </div>
                    <p className="font-mono-tech text-xs text-sky-600 dark:text-cyan-400 mb-1">
                      {stage.step}
                    </p>
                    <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-2">
                      {stage.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-[210px]">
                      {stage.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ─── WHY AQVORN ───────────────────────────────────────────────────── */}
        <section className="relative py-20 lg:py-24 border-b border-slate-200 dark:border-cyan-400/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5 flex flex-col items-center justify-center text-center space-y-6">
                <div className="relative w-56 h-56 sm:w-64 sm:h-64 rounded-2xl aq-glass-card flex items-center justify-center">
                  <div className="absolute inset-0 aq-radial-glow pointer-events-none" />
                  <AqvornLogo className="w-36 h-36 sm:w-44 sm:h-44 relative z-10" glow />
                </div>
                <div>
                  <p className="font-mono-tech text-xs tracking-[0.2em] text-sky-600 dark:text-cyan-400">
                    Why AQVORN
                  </p>
                  <h2 className="font-display text-3xl font-bold text-slate-900 dark:text-white mt-1.5">
                    Built for Precision &amp; Longevity
                  </h2>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {WHY_AQVORN.map((item) => (
                  <div key={item.title} className="aq-glass-card rounded-xl p-6 space-y-2">
                    <ShieldCheck className="w-5 h-5 text-sky-600 dark:text-cyan-400" />
                    <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ─── CONTACT SECTION ──────────────────────────────────────────────── */}
        <section id="contact" className="relative py-20 lg:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-12 space-y-2">
              <p className="font-mono-tech text-xs tracking-[0.2em] text-sky-600 dark:text-cyan-400">
                Contact
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
                Let&apos;s Build Together.
              </h2>
              <p className="text-slate-600 dark:text-slate-300">
                Have an idea? Let&apos;s make it real. Reach out directly through WhatsApp or Email.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Contact Info & Live Google Map */}
              <div className="lg:col-span-5 space-y-5">
                <div className="aq-glass-card rounded-xl p-6 space-y-4">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Founder</p>
                    <p className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                      {COMPANY.founder}
                    </p>
                    <p className="text-xs text-sky-600 dark:text-cyan-400">{COMPANY.founderTitle}</p>
                  </div>

                  <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800 text-sm">
                    <div className="flex items-start gap-3">
                      <MapPin className="w-4 h-4 text-sky-600 dark:text-cyan-400 shrink-0 mt-1" />
                      <span>{COMPANY.location}</span>
                    </div>
                    <a
                      href={`mailto:${COMPANY.email}`}
                      className="flex items-center gap-3 hover:text-sky-600 dark:hover:text-cyan-400 transition-colors"
                    >
                      <Mail className="w-4 h-4 text-sky-600 dark:text-cyan-400 shrink-0" />
                      <span className="break-all">{COMPANY.email}</span>
                    </a>
                    <a
                      href={`tel:${COMPANY.phoneDisplay.replace(/\s+/g, '')}`}
                      className="flex items-center gap-3 hover:text-sky-600 dark:hover:text-cyan-400 transition-colors"
                    >
                      <Phone className="w-4 h-4 text-sky-600 dark:text-cyan-400 shrink-0" />
                      <span>{COMPANY.phoneDisplay}</span>
                    </a>
                  </div>
                </div>

                {/* Live Interactive Google Maps Location */}
                <LocationMap isDark={isDark} quotaExceeded={quotaExceeded} />
              </div>

              {/* Static-Compatible Enquiry Form (WhatsApp & Mailto) */}
              <div className="lg:col-span-7 aq-glass-card rounded-xl p-6 sm:p-8 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="aq-name" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      Full Name *
                    </label>
                    <input
                      id="aq-name"
                      type="text"
                      value={formState.name}
                      onChange={(e) => setFormState((s) => ({ ...s, name: e.target.value }))}
                      placeholder="Your full name"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-50 dark:bg-[#050c1a] border border-slate-300 dark:border-slate-700/80 text-slate-900 dark:text-white focus:outline-none focus:border-sky-600 dark:focus:border-cyan-400"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="aq-email" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      Email Address *
                    </label>
                    <input
                      id="aq-email"
                      type="email"
                      value={formState.email}
                      onChange={(e) => setFormState((s) => ({ ...s, email: e.target.value }))}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-50 dark:bg-[#050c1a] border border-slate-300 dark:border-slate-700/80 text-slate-900 dark:text-white focus:outline-none focus:border-sky-600 dark:focus:border-cyan-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="aq-phone" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      Phone Number
                    </label>
                    <input
                      id="aq-phone"
                      type="tel"
                      value={formState.phone}
                      onChange={(e) => setFormState((s) => ({ ...s, phone: e.target.value }))}
                      placeholder="+91 ..."
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-50 dark:bg-[#050c1a] border border-slate-300 dark:border-slate-700/80 text-slate-900 dark:text-white focus:outline-none focus:border-sky-600 dark:focus:border-cyan-400"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="aq-service" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      Service Required
                    </label>
                    <select
                      id="aq-service"
                      value={formState.service}
                      onChange={(e) => setFormState((s) => ({ ...s, service: e.target.value }))}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-50 dark:bg-[#050c1a] border border-slate-300 dark:border-slate-700/80 text-slate-900 dark:text-white focus:outline-none focus:border-sky-600 dark:focus:border-cyan-400"
                    >
                      {SERVICES.map((srv) => (
                        <option key={srv.id} value={srv.title}>
                          {srv.title}
                        </option>
                      ))}
                      <option value="General Innovation Consultation">
                        General Innovation Consultation
                      </option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="aq-message" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Project Description *
                  </label>
                  <textarea
                    id="aq-message"
                    rows={4}
                    value={formState.message}
                    onChange={(e) => setFormState((s) => ({ ...s, message: e.target.value }))}
                    placeholder="Briefly describe what you want to build, your timeline, or technical goals..."
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-50 dark:bg-[#050c1a] border border-slate-300 dark:border-slate-700/80 text-slate-900 dark:text-white focus:outline-none focus:border-sky-600 dark:focus:border-cyan-400 resize-y"
                  />
                </div>

                {formError && (
                  <p className="text-xs font-medium text-rose-600 dark:text-rose-400" role="alert">
                    {formError}
                  </p>
                )}
                {formNotice && (
                  <p className="text-xs font-medium text-sky-700 dark:text-cyan-300" role="status">
                    {formNotice}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleSendWhatsApp}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold rounded-lg bg-sky-600 hover:bg-sky-500 dark:bg-cyan-500 dark:hover:bg-cyan-400 text-white dark:text-slate-950 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Send Enquiry via WhatsApp
                  </button>
                  <button
                    type="button"
                    onClick={handleSendEmail}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold rounded-lg border border-slate-300 dark:border-cyan-400/35 text-slate-800 dark:text-slate-100 hover:border-sky-600 dark:hover:border-cyan-300 transition-colors"
                  >
                    <Mail className="w-4 h-4 text-sky-600 dark:text-cyan-400" />
                    Send via Email App
                  </button>
                </div>

                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed pt-2 border-t border-slate-200 dark:border-slate-800">
                  Static-hosting ready: enquiries open directly in WhatsApp (+91 8197208381) or your default email client with details prefilled—no paid server required. See the project README if you later wish to connect a backend endpoint for automatic enquiry storage.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ─── FOOTER ───────────────────────────────────────────────────────── */}
      <footer className="border-t border-slate-200 dark:border-cyan-400/15 bg-white dark:bg-[#03060d] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-slate-200 dark:border-slate-800/80">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2.5">
                <AqvornLogo className="w-7 h-7" glow={isDark} />
                <span className="font-display text-lg font-bold tracking-[0.12em] text-slate-900 dark:text-white">
                  AQVORN
                </span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {COMPANY.tagline}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-500">
                Founded by {COMPANY.founder}
              </p>
            </div>

            <div className="space-y-2.5">
              <h4 className="font-display text-xs font-semibold tracking-[0.16em] text-slate-900 dark:text-white uppercase">
                Get in Touch
              </h4>
              <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
                <li>
                  <a href={`tel:${COMPANY.phoneDisplay.replace(/\s+/g, '')}`} className="hover:text-sky-600 dark:hover:text-cyan-400 transition-colors">
                    {COMPANY.phoneDisplay}
                  </a>
                </li>
                <li>
                  <a href={`mailto:${COMPANY.email}`} className="hover:text-sky-600 dark:hover:text-cyan-400 transition-colors break-all">
                    {COMPANY.email}
                  </a>
                </li>
                <li>{COMPANY.shortLocation}</li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <h4 className="font-display text-xs font-semibold tracking-[0.16em] text-slate-900 dark:text-white uppercase">
                Navigation
              </h4>
              <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
                {NAV_LINKS.map((link) => (
                  <li key={link.id}>
                    <a href={link.href} className="hover:text-sky-600 dark:hover:text-cyan-400 transition-colors">
                      {link.label.charAt(0) + link.label.slice(1).toLowerCase()}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2.5">
              <h4 className="font-display text-xs font-semibold tracking-[0.16em] text-slate-900 dark:text-white uppercase">
                Connect
              </h4>
              <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
                {COMPANY.socials.map((soc) => (
                  <li key={soc.label}>
                    <a
                      href={soc.href}
                      title={soc.handle}
                      className="hover:text-sky-600 dark:hover:text-cyan-400 transition-colors"
                    >
                      {soc.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-500">
            <p>© 2026 AQVORN. All rights reserved.</p>
            <p>Technology for a Better Tomorrow.</p>
          </div>
        </div>
      </footer>

      {/* Interactive Modals */}
      <ServiceModal
        service={activeService}
        onClose={() => setActiveService(null)}
        onEnquire={handleJumpToEnquiry}
      />
      <ProjectModal
        project={activeProject}
        onClose={() => setActiveProject(null)}
        onEnquire={handleJumpToEnquiry}
      />
      <WatchDemoModal open={demoOpen} onClose={() => setDemoOpen(false)} />
    </div>
  );
}

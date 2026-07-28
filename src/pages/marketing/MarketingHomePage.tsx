import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  AudioLines,
  BarChart3,
  BookOpen,
  Bot,
  Boxes,
  BrainCircuit,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Code2,
  Database,
  ExternalLink,
  FileText,
  Github,
  GraduationCap,
  KeyRound,
  LayoutGrid,
  ListOrdered,
  MessageCircle,
  MessageSquare,
  Mic,
  Plane,
  ScanEye,
  Scale,
  Search,
  SearchCheck,
  Settings2,
  Sparkles,
  Target,
  TrendingUp,
  Video,
  Workflow,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import LaunchButton from "@/components/ui/LaunchButton";
import MouseEffects from "@/components/ui/MouseEffects";
import ScrollReveal from "@/components/ui/ScrollReveal";
import HeroInterviewDemo from "@/components/marketing/HeroInterviewDemo";
import { APP_BRAND_NAME } from "@/lib/branding";
import { ROUTES } from "@/lib/constants";
import { useAppSelector } from "@/store/hooks";
import {
  MARKETING_AGENTS,
  MARKETING_DEMEANOR,
  MARKETING_FEATURES,
  MARKETING_FINAL_CTA,
  MARKETING_FOOTER,
  MARKETING_MODULES,
  MARKETING_OUTCOMES,
  MARKETING_TECH,
  MARKETING_TEXT,
  MARKETING_WORKFLOW,
} from "@/pages/marketing/marketingHome.constants";

const FEATURE_ICON_MAP: Record<string, LucideIcon> = {
  target: Target,
  brain: BrainCircuit,
  resume: FileText,
  report: BarChart3,
  mic: Mic,
  bookOpen: BookOpen,
  trendingUp: TrendingUp,
  keyRound: KeyRound,
};

const MODULE_ICON_MAP: Record<string, LucideIcon> = {
  video: Video,
  bookOpen: BookOpen,
  graduationCap: GraduationCap,
  messageSquare: MessageSquare,
  settings: Settings2,
};

const TECH_ICON_MAP: Record<string, LucideIcon> = {
  workflow: Workflow,
  searchCheck: SearchCheck,
  database: Database,
  zap: Zap,
  audioLines: AudioLines,
  boxes: Boxes,
};

const AGENT_ICON_MAP: Record<string, LucideIcon> = {
  clipboardList: ClipboardList,
  messageCircle: MessageCircle,
  scale: Scale,
  search: Search,
  scanEye: ScanEye,
};

const NAV_ICON_MAP: Record<string, LucideIcon> = {
  layoutGrid: LayoutGrid,
  sparkles: Sparkles,
  bot: Bot,
  listOrdered: ListOrdered,
  code: Code2,
  bookOpen: BookOpen,
  graduationCap: GraduationCap,
};

/** Inline SVG grid pattern – ultra-subtle */
const TECH_GRID_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60'%3E%3Cpath d='M 60 0 L 0 0 0 60' fill='none' stroke='%23ffffff' stroke-width='0.5'/%3E%3C/svg%3E")`;

export default function MarketingHomePage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAppSelector((state) => state.user);

  const handleStartNow = useCallback(() => {
    if (isAuthenticated) {
      navigate(ROUTES.interviewIntro);
      return;
    }
    navigate(ROUTES.auth, {
      state: { from: { pathname: ROUTES.interviewIntro } },
    });
  }, [isAuthenticated, navigate]);

  const scrollTo = useCallback((href: string) => {
    const el = document.querySelector(href);
    el?.scrollIntoView({ behavior: "smooth" });
  }, []);

  // Navbar scroll-aware: 下滑后导航栏加深
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="relative h-full w-full overflow-y-auto">
      <MouseEffects />

      {/* ===== Global background gradient ===== */}
      <div
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background:
            "linear-gradient(180deg, #0A0A0A 0%, #101020 40%, #1A1A2E 100%)",
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          backgroundImage: TECH_GRID_SVG,
          backgroundRepeat: "repeat",
          opacity: 0.05,
        }}
        aria-hidden="true"
      />

      {/* ===== NAVBAR ===== */}
      <header
        className={`fixed inset-x-0 top-0 z-30 transition-all duration-300 ${
          scrolled
            ? "border-b border-white/[0.08] bg-[#0A0A0A]/85 shadow-[0_1px_24px_rgba(0,0,0,0.4)] backdrop-blur-xl"
            : "border-b border-white/[0.04] bg-gradient-to-r from-transparent via-[#0A0A0A]/40 to-transparent backdrop-blur-md"
        }`}
      >
        {/* Top glow line */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-px"
          style={{
            background: "linear-gradient(90deg, transparent 0%, rgba(91,184,208,0.15) 50%, transparent 100%)",
          }}
        />

        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6 md:px-8">
          {/* Left: Logo with glow */}
          <div className="group flex shrink-0 items-center gap-3">
            <div className="relative">
              <img
                src="/mockpilot-mark.png"
                alt={APP_BRAND_NAME}
                className="relative z-10 h-9 w-9 rounded-full border border-white/20 object-cover transition-all group-hover:border-[#5BB8D0]/40"
              />
              <div className="absolute inset-0 rounded-full bg-[#3996AE]/20 opacity-0 blur-md transition-opacity group-hover:opacity-100" />
            </div>
            <span
              className="whitespace-nowrap bg-gradient-to-r from-[#5BB8D0] to-[#3996AE] bg-clip-text text-lg font-bold tracking-tight text-transparent"
              style={{ filter: "drop-shadow(0 0 6px rgba(91,184,208,0.2))" }}
            >
              {APP_BRAND_NAME}
            </span>
          </div>

          {/* Center: Nav links (hidden on mobile/tablet) */}
          <nav className="hidden items-center gap-0.5 lg:flex">
            {MARKETING_TEXT.navLinks.map((link) => {
              const Icon = NAV_ICON_MAP[link.icon] ?? null;
              return (
                <button
                  key={link.href}
                  onClick={() => scrollTo(link.href)}
                  className="relative inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-sm text-[#B0B0B0] transition-all hover:bg-white/[0.04] hover:text-white"
                >
                  {/* 窄屏隐藏图标，保证导航项单行放得下 */}
                  {Icon && <Icon className="hidden h-3.5 w-3.5 opacity-60 xl:block" />}
                  {link.label}
                </button>
              );
            })}

            {/* Divider */}
            <div className="mx-2 h-4 w-px bg-white/[0.08]" />

            {/* External links */}
            {MARKETING_TEXT.externalLinks.map((link) => {
              const Icon = NAV_ICON_MAP[link.icon] ?? null;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-sm text-[#B0B0B0] transition-all hover:bg-white/[0.04] hover:text-[#5BB8D0]"
                >
                  {Icon && <Icon className="h-3.5 w-3.5 opacity-60" />}
                  {link.label}
                  <ExternalLink className="h-3 w-3 opacity-40" />
                </a>
              );
            })}
          </nav>

          {/* Right: CTA 纸飞机起飞按钮 */}
          <div className="relative shrink-0">
            <LaunchButton
              label={MARKETING_TEXT.startNow}
              onClick={handleStartNow}
              icon={<Plane className="h-4 w-4" />}
              size="md"
              className="relative z-10"
            />
            <div className="absolute inset-0 rounded-full bg-[#3996AE]/30 opacity-60 blur-lg transition-opacity hover:opacity-80" />
          </div>
        </div>
      </header>

      {/* ===== HERO SECTION ===== */}
      <section className="relative flex min-h-screen items-center justify-center px-6 pt-20 pb-16 md:px-8">
        {/* Decorative blur orbs */}
        <div
          className="pointer-events-none absolute left-1/2 top-1/3 -z-0 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-20 blur-[120px]"
          style={{ background: "radial-gradient(circle, #3996AE 0%, transparent 70%)" }}
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-[1fr_1.25fr] lg:gap-10">
          {/* Left: copy */}
          <div className="text-center lg:text-left">
            {/* Badge */}
            <div className="hero-fade-up hero-fade-up-1 mb-6 inline-flex items-center gap-2 rounded-full border border-[#3996AE]/20 bg-[#3996AE]/10 px-4 py-1.5 text-xs font-medium text-[#5BB8D0]">
              <Sparkles className="h-3.5 w-3.5" />
              AI 面试评估工具
            </div>

            {/* Title */}
            <h1
              className="hero-fade-up hero-fade-up-2 bg-gradient-to-r from-[#5BB8D0] to-[#3996AE] bg-clip-text text-4xl leading-tight text-transparent md:text-5xl lg:text-6xl"
              style={{
                fontFamily: '"Audiowide", system-ui, sans-serif',
                letterSpacing: "0.02em",
                filter: "drop-shadow(0 0 20px rgba(96, 165, 250, 0.35))",
              }}
            >
              {MARKETING_TEXT.heroTitle}
            </h1>

            {/* Subtitle */}
            <p className="hero-fade-up hero-fade-up-3 mx-auto mt-6 max-w-xl text-lg leading-relaxed text-[#94A3B8] md:text-xl lg:mx-0">
              {MARKETING_TEXT.heroSubtitle}
            </p>

            {/* Dual CTA buttons */}
            <div className="hero-fade-up hero-fade-up-4 mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row lg:justify-start">
              <LaunchButton
                label={MARKETING_TEXT.primaryCta}
                onClick={handleStartNow}
                icon={<Plane className="h-5 w-5" />}
                size="md"
              />
              <Button
                variant="outline"
                className="btn-glass btn-glass--dark group h-12 rounded-full px-8 text-base"
                onClick={() => scrollTo("#features")}
              >
                {MARKETING_TEXT.secondaryCta}
                <ChevronDown className="ml-1.5 h-4 w-4 opacity-60 transition-transform duration-300 group-hover:translate-y-0.5 group-hover:opacity-100" />
              </Button>
            </div>

            {/* Trust badge */}
            <p className="hero-fade-up hero-fade-up-5 mt-6 text-sm text-[#A0A0A0]">
              {MARKETING_TEXT.trustBadge}
            </p>
          </div>

          {/* Right: 产品演示窗口 */}
          <div className="hero-fade-up hero-fade-up-5">
            <HeroInterviewDemo />
          </div>
        </div>
      </section>

      {/* ===== PRODUCT MODULES (bento grid) ===== */}
      <section
        id="modules"
        className="relative mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-16 md:px-8 md:py-20"
      >
        <ScrollReveal className="mb-10 text-center">
          <h2
            className="bg-gradient-to-r from-[#5BB8D0] to-[#3996AE] bg-clip-text text-3xl font-bold text-transparent md:text-4xl"
            style={{ filter: "drop-shadow(0 0 10px rgba(96, 165, 250, 0.2))" }}
          >
            {MARKETING_TEXT.modulesTitle}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#A0A0A0]">
            {MARKETING_TEXT.modulesSubtitle}
          </p>
        </ScrollReveal>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
          {MARKETING_MODULES.map((module, index) => {
            const Icon = MODULE_ICON_MAP[module.icon] ?? LayoutGrid;
            // 前 2 个主板块大卡占 3 列，后 3 个辅助板块小卡各占 2 列
            const isPrimary = index < 2;
            return (
              <ScrollReveal
                key={module.name}
                delay={index * 0.1}
                className={isPrimary ? "lg:col-span-3" : "lg:col-span-2"}
              >
                <article className="group h-full rounded-2xl border border-white/[0.06] bg-white/[0.03] p-6 backdrop-blur-md transition-all hover:border-[#5BB8D0]/20 hover:bg-white/[0.06] hover:shadow-[0_0_20px_rgba(91,184,208,0.06)]">
                  <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#3996AE]/10 text-[#5BB8D0] transition-colors group-hover:bg-[#3996AE]/20">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mb-2 text-lg font-semibold text-[#E0E0E0]">
                    {module.name}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#A0A0A0]">
                    {module.description}
                  </p>
                </article>
              </ScrollReveal>
            );
          })}
        </div>
      </section>

      {/* ===== FEATURE HIGHLIGHTS (glass cards) ===== */}
      <section
        id="features"
        className="relative mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-16 md:px-8 md:py-20"
      >
        <ScrollReveal className="mb-10 text-center">
          <h2
            className="bg-gradient-to-r from-[#5BB8D0] to-[#3996AE] bg-clip-text text-3xl font-bold text-transparent md:text-4xl"
            style={{ filter: "drop-shadow(0 0 10px rgba(96, 165, 250, 0.2))" }}
          >
            {MARKETING_TEXT.featuresTitle}
          </h2>
        </ScrollReveal>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {MARKETING_FEATURES.map((item, index) => {
            const Icon = FEATURE_ICON_MAP[item.icon] ?? Target;
            return (
              <ScrollReveal key={item.title} delay={index * 0.1}>
                <article
                  className="group h-full rounded-2xl border border-white/[0.06] bg-white/[0.03] p-6 backdrop-blur-md transition-all hover:border-[#5BB8D0]/20 hover:bg-white/[0.06] hover:shadow-[0_0_20px_rgba(91,184,208,0.06)]"
                >
                  <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#3996AE]/10 text-[#5BB8D0] transition-colors group-hover:bg-[#3996AE]/20">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mb-2 text-base font-semibold text-[#E0E0E0]">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#A0A0A0]">
                    {item.description}
                  </p>
                </article>
              </ScrollReveal>
            );
          })}
        </div>
      </section>

      {/* ===== MULTI-AGENT SHOWCASE ===== */}
      <section
        id="agents"
        className="relative mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-16 md:px-8 md:py-20"
      >
        <ScrollReveal className="mb-10 text-center">
          <h2
            className="bg-gradient-to-r from-[#5BB8D0] to-[#3996AE] bg-clip-text text-3xl font-bold text-transparent md:text-4xl"
            style={{ filter: "drop-shadow(0 0 10px rgba(96, 165, 250, 0.2))" }}
          >
            多 Agent 协作面试
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#A0A0A0]">
            5 位 AI 智能体各司其职，模拟真实多面试官协同场景
          </p>
        </ScrollReveal>

        {/* Agent pipeline */}
        <div className="flex flex-col items-center gap-3 lg:flex-row lg:gap-0">
          {MARKETING_AGENTS.map((agent, index) => {
            const Icon = AGENT_ICON_MAP[agent.icon] ?? Target;
            const isLast = index === MARKETING_AGENTS.length - 1;
            const card = (
              <ScrollReveal delay={index * 0.12} direction={index % 2 === 0 ? "up" : "down"} className="flex h-full flex-1">
                <div className="group flex h-full flex-col rounded-2xl border border-white/[0.06] bg-white/[0.03] p-5 text-center backdrop-blur-md transition-all hover:border-[#5BB8D0]/20 hover:bg-white/[0.06]">
                  <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#3996AE]/10 text-[#5BB8D0] transition-colors group-hover:bg-[#3996AE]/20">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mb-1 text-sm font-semibold text-[#E0E0E0]">
                    {agent.name}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#A0A0A0]">
                    {agent.description}
                  </p>
                </div>
              </ScrollReveal>
            );
            // 前4个卡片和箭头在同一个 flex-1 容器内，最后一个卡片独占且需补偿箭头空间
            return isLast ? (
              <div key={agent.name} className="lg:flex-[0.85]">
                {card}
              </div>
            ) : (
              <div key={agent.name} className="flex items-center gap-3 lg:flex-1">
                {card}
                <ArrowRight className="hidden h-4 w-4 shrink-0 text-[#3996AE]/40 lg:block" />
              </div>
            );
          })}
        </div>
      </section>

      {/* ===== WORKFLOW + OUTCOMES ===== */}
      <section
        id="workflow"
        className="relative mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-10 md:px-8 md:py-16"
      >
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          {/* Workflow */}
          <ScrollReveal direction="left">
            <article className="h-full rounded-2xl border border-white/[0.06] bg-white/[0.03] p-6 backdrop-blur-md md:p-8">
              <h2 className="text-2xl font-bold text-[#E0E0E0]">
                {MARKETING_TEXT.workflowTitle}
              </h2>
              <ol className="mt-5 space-y-3">
                {MARKETING_WORKFLOW.map((step, index) => (
                  <ScrollReveal key={step} delay={0.15 + index * 0.1}>
                    <li
                      className="flex items-start gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 transition-colors hover:border-[#5BB8D0]/15"
                    >
                      <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#3996AE]/15 text-xs font-semibold text-[#5BB8D0]">
                        {index + 1}
                      </span>
                      <span className="text-sm text-[#D0D0D0]">{step}</span>
                    </li>
                  </ScrollReveal>
                ))}
              </ol>
            </article>
          </ScrollReveal>

          {/* Outcomes */}
          <ScrollReveal direction="right" delay={0.15}>
            <article className="h-full rounded-2xl border border-white/[0.06] bg-white/[0.03] p-6 backdrop-blur-md md:p-8">
              <h2 className="text-2xl font-bold text-[#E0E0E0]">
                {MARKETING_TEXT.outcomeTitle}
              </h2>
              <ul className="mt-5 space-y-4">
                {MARKETING_OUTCOMES.map((outcome, index) => (
                  <ScrollReveal key={outcome} delay={0.2 + index * 0.1}>
                    <li
                      className="flex items-start gap-3 text-sm text-[#D0D0D0]"
                    >
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#5BB8D0]" />
                      {outcome}
                    </li>
                  </ScrollReveal>
                ))}
              </ul>
            </article>
          </ScrollReveal>
        </div>
      </section>

      {/* ===== DEMEANOR ANALYSIS SHOWCASE ===== */}
      <ScrollReveal>
        <section className="relative mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-10 md:px-8 md:py-16">
          <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#3996AE]/[0.06] to-transparent p-6 backdrop-blur-md md:p-10">
            <div className="flex flex-col items-center gap-8 md:flex-row">
              {/* Left: Icon + visual */}
              <div className="flex shrink-0 items-center justify-center">
                <div className="relative">
                  <div className="flex h-28 w-28 items-center justify-center rounded-2xl border border-[#5BB8D0]/20 bg-[#3996AE]/10">
                    <ScanEye className="h-14 w-14 text-[#5BB8D0]" />
                  </div>
                  <div className="absolute -right-2 -top-2 rounded-full border border-[#5BB8D0]/30 bg-[#0A0A0A] px-2.5 py-1 text-[10px] font-semibold text-[#5BB8D0]">
                    AI
                  </div>
                </div>
              </div>
              {/* Right: Content */}
              <div className="text-center md:text-left">
                <p className="mb-1 text-xs font-semibold tracking-wider text-[#5BB8D0]">
                  {MARKETING_DEMEANOR.subtitle}
                </p>
                <h2 className="mt-1 text-2xl font-bold text-[#E0E0E0] md:text-3xl">
                  {MARKETING_DEMEANOR.title}
                </h2>
                <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#A0A0A0]">
                  {MARKETING_DEMEANOR.description}
                </p>
              </div>
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* ===== TECH ARCHITECTURE HIGHLIGHTS ===== */}
      <section
        id="tech"
        className="relative mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-16 md:px-8 md:py-20"
      >
        <ScrollReveal className="mb-8 text-center">
          <h2
            className="bg-gradient-to-r from-[#5BB8D0] to-[#3996AE] bg-clip-text text-3xl font-bold text-transparent md:text-4xl"
            style={{ filter: "drop-shadow(0 0 10px rgba(96, 165, 250, 0.2))" }}
          >
            {MARKETING_TECH.title}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#A0A0A0]">
            {MARKETING_TECH.subtitle}
          </p>
        </ScrollReveal>
        {/* Tech stack badges */}
        <ScrollReveal className="mb-10 flex flex-wrap items-center justify-center gap-2.5">
          {MARKETING_TECH.badges.map((badge) => (
            <span
              key={badge}
              className="rounded-full border border-white/[0.08] bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-[#B0B0B0] transition-colors hover:border-[#5BB8D0]/30 hover:text-[#5BB8D0]"
            >
              {badge}
            </span>
          ))}
        </ScrollReveal>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {MARKETING_TECH.highlights.map((item, index) => {
            const Icon = TECH_ICON_MAP[item.icon] ?? Workflow;
            return (
              <ScrollReveal key={item.title} delay={index * 0.08}>
                <article className="group h-full rounded-2xl border border-white/[0.06] bg-white/[0.03] p-6 backdrop-blur-md transition-all hover:border-[#5BB8D0]/20 hover:bg-white/[0.06] hover:shadow-[0_0_20px_rgba(91,184,208,0.06)]">
                  <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#3996AE]/10 text-[#5BB8D0] transition-colors group-hover:bg-[#3996AE]/20">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mb-2 text-base font-semibold text-[#E0E0E0]">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#A0A0A0]">
                    {item.description}
                  </p>
                </article>
              </ScrollReveal>
            );
          })}
        </div>
      </section>

      {/* ===== FINAL CTA ===== */}
      <ScrollReveal>
        <section className="relative mx-auto w-full max-w-6xl px-6 py-16 md:px-8 md:py-24">
          <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#3996AE]/[0.12] via-transparent to-[#5BB8D0]/[0.06] px-6 py-14 text-center backdrop-blur-md md:py-20">
            {/* 背景光晕 */}
            <div className="pointer-events-none absolute left-1/2 top-0 h-64 w-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#3996AE]/20 blur-[100px]" />
            <h2 className="relative text-3xl font-bold text-[#E0E0E0] md:text-4xl">
              {MARKETING_FINAL_CTA.title}
            </h2>
            <p className="relative mt-4 text-sm text-[#A0A0A0] md:text-base">
              {MARKETING_FINAL_CTA.subtitle}
            </p>
            <div className="relative mt-8 flex justify-center">
              <LaunchButton
                label={MARKETING_FINAL_CTA.button}
                onClick={handleStartNow}
                icon={<Plane className="h-5 w-5" />}
                size="md"
              />
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* ===== FOOTER ===== */}
      <ScrollReveal>
        <footer className="mt-10 border-t border-white/[0.06] bg-[#0A0A0A]/50">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-6 py-10 md:flex-row md:justify-between md:px-8">
          {/* Left: Brand */}
          <div className="flex items-center gap-2.5">
            <img
              src="/mockpilot-mark.png"
              alt={APP_BRAND_NAME}
              className="h-7 w-7 rounded-full border border-white/15 object-cover"
            />
            <span className="bg-gradient-to-r from-[#5BB8D0] to-[#3996AE] bg-clip-text text-sm font-bold text-transparent">
              {APP_BRAND_NAME}
            </span>
            <span className="ml-2 text-xs text-[#606060]">
              {MARKETING_FOOTER.tagline}
            </span>
          </div>

          {/* Center: Links */}
          <nav className="flex items-center gap-5">
            {MARKETING_FOOTER.links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target={link.href.startsWith("http") ? "_blank" : undefined}
                rel={link.href.startsWith("http") ? "noopener noreferrer" : undefined}
                className="text-xs text-[#808080] transition-colors hover:text-[#5BB8D0]"
              >
                {link.label === "GitHub" ? (
                  <span className="flex items-center gap-1">
                    <Github className="h-3.5 w-3.5" />
                    {link.label}
                  </span>
                ) : (
                  link.label
                )}
              </a>
            ))}
          </nav>

          {/* Right: Copyright */}
          <p className="text-xs text-[#505050]">{MARKETING_FOOTER.copyright}</p>
        </div>
      </footer>
      </ScrollReveal>
    </div>
  );
}

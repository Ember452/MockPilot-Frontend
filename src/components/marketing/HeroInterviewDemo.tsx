import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Camera, Lightbulb, Mic, Plus, Send } from "lucide-react";
import { MARKETING_HERO_DEMO } from "@/pages/marketing/marketingHome.constants";

/** 打字机逐字间隔 */
const TYPE_INTERVAL_MS = 45;
/** 面试官消息打完后的停留时间 */
const INTERVIEWER_HOLD_MS = 1100;
/** 候选人消息的停留时间 */
const CANDIDATE_HOLD_MS = 1700;
/** 一轮播完后的停顿，随后淡出重播 */
const LOOP_PAUSE_MS = 4000;

const SCRIPT = MARKETING_HERO_DEMO.script;

// 头部胶囊的时间轴锚点：评分出现、追问开始、进入第二题
const SCORE_1_INDEX = SCRIPT.findIndex((step) => step.id === "s1");
const SCORE_2_INDEX = SCRIPT.findIndex((step) => step.id === "s2");
const FOLLOW_UP_INDEX = SCRIPT.findIndex((step) => step.id === "f1");
const QUESTION_2_INDEX = SCRIPT.findIndex((step) => step.id === "q2");

type DemoStep = (typeof SCRIPT)[number];

// jsdom 无 matchMedia，需守卫（与 MouseEffects 同款写法）
const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  Boolean(
    window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

/** 打字机文本：仅激活时逐字输出，非激活直接渲染全文 */
function TypewriterText({ text, active }: { text: string; active: boolean }) {
  const [length, setLength] = useState(0);

  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => {
      setLength((prev) => {
        if (prev >= text.length) {
          clearInterval(timer);
          return prev;
        }
        return prev + 1;
      });
    }, TYPE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [text, active]);

  if (!active) return <>{text}</>;
  return (
    <>
      {text.slice(0, length)}
      {length < text.length ? (
        <span className="ml-0.5 inline-block h-3 w-[2px] animate-pulse bg-[#5BB8D0] align-middle" />
      ) : null}
    </>
  );
}

/** 复刻 ChatBubble 的四种气泡样式（候选人/AI/评分/追问） */
function DemoBubble({
  step,
  isLatest,
  animated,
}: {
  step: DemoStep;
  isLatest: boolean;
  animated: boolean;
}) {
  const isCandidate = step.role === "candidate";
  const variant = "variant" in step ? step.variant : undefined;

  let bubbleClass =
    "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed md:text-[13px]";
  let label: string | null = null;

  if (isCandidate) {
    bubbleClass +=
      " rounded-br-md bg-gradient-to-br from-[#5BB8D0] to-[#3996AE] text-white shadow-[0_4px_14px_rgba(57,150,174,0.35)]";
  } else if (variant === "feedback") {
    bubbleClass +=
      " rounded-bl-md border border-emerald-500/25 bg-emerald-900/20 text-emerald-100";
    label = "Score Feedback";
  } else if (variant === "followUp") {
    bubbleClass +=
      " rounded-bl-md border border-amber-500/25 bg-amber-900/20 text-amber-100";
    label = "追问问题";
  } else {
    bubbleClass += " rounded-bl-md bg-white/[0.07] text-slate-200";
  }

  return (
    <motion.div
      layout="position"
      initial={animated ? { opacity: 0, y: 14 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className={`flex ${isCandidate ? "justify-end" : "justify-start"}`}
    >
      <div className={bubbleClass}>
        {label ? (
          <p
            className={`mb-1 text-[10px] font-semibold tracking-wide ${
              variant === "feedback" ? "text-emerald-400" : "text-amber-400"
            }`}
          >
            {label}
          </p>
        ) : null}
        <p>
          <TypewriterText
            text={step.text}
            active={animated && isLatest && step.role === "interviewer"}
          />
        </p>
      </div>
    </motion.div>
  );
}

/** InterviewHeader 式状态胶囊 */
function HeaderPill({
  children,
  tone = "default",
}: {
  children: React.ReactNode;
  tone?: "default" | "brand" | "amber";
}) {
  const toneClass =
    tone === "brand"
      ? "border-[#5BB8D0]/30 bg-[#3996AE]/15 text-[#5BB8D0]"
      : tone === "amber"
        ? "border-amber-500/30 bg-amber-900/20 text-amber-300"
        : "border-white/10 bg-white/[0.05] text-slate-300";
  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-medium ${toneClass}`}
    >
      {children}
    </motion.span>
  );
}

/**
 * 首屏产品演示窗：自动循环播放「面试对话 + 实时评分」，
 * UI 复刻真实面试室（InterviewHeader / ChatBubble / 摄像头 PIP / SmartComposer）。
 */
export default function HeroInterviewDemo() {
  const [reducedMotion] = useState(prefersReducedMotion);
  // 已显示的消息条数；reduced-motion 下直接静态展示全部
  const [visibleCount, setVisibleCount] = useState(reducedMotion ? SCRIPT.length : 1);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    if (reducedMotion) return;
    if (visibleCount >= SCRIPT.length) {
      const timer = setTimeout(() => {
        setVisibleCount(1);
        setCycle((prev) => prev + 1);
      }, LOOP_PAUSE_MS);
      return () => clearTimeout(timer);
    }
    const current = SCRIPT[visibleCount - 1];
    // 面试官消息需等打字机播完，候选人消息整条出现后停留
    const delay =
      current.role === "interviewer"
        ? current.text.length * TYPE_INTERVAL_MS + INTERVIEWER_HOLD_MS
        : CANDIDATE_HOLD_MS;
    const timer = setTimeout(() => setVisibleCount((prev) => prev + 1), delay);
    return () => clearTimeout(timer);
  }, [visibleCount, cycle, reducedMotion]);

  // 胶囊随剧情联动：追问胶囊在进入第二题后消失，总分/题号随之更新
  const showFollowUpPill =
    visibleCount > FOLLOW_UP_INDEX && visibleCount <= QUESTION_2_INDEX;
  const showScorePill = visibleCount > SCORE_1_INDEX;
  const scorePillText =
    visibleCount > SCORE_2_INDEX
      ? MARKETING_HERO_DEMO.scorePillNext
      : MARKETING_HERO_DEMO.scorePill;
  const questionPillText =
    visibleCount > QUESTION_2_INDEX
      ? MARKETING_HERO_DEMO.questionPillNext
      : MARKETING_HERO_DEMO.questionPill;

  return (
    <div className="relative mx-auto w-full max-w-2xl">
      {/* Ambient glow */}
      <div
        className="pointer-events-none absolute -inset-6 rounded-3xl bg-[#3996AE]/20 opacity-40 blur-3xl"
        aria-hidden="true"
      />

      {/* Window frame（轻微 3D 透视，hover 回正；16:10 真实电脑屏比例） */}
      <div className="relative flex aspect-[16/10] flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0D0F1A]/90 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.6)] backdrop-blur-xl transition-transform duration-500 [transform:perspective(1400px)_rotateX(4deg)_rotateY(-3deg)] hover:[transform:perspective(1400px)_rotateX(0deg)_rotateY(0deg)]">
        {/* Title bar */}
        <div className="flex items-center gap-2 border-b border-white/[0.08] bg-white/[0.03] px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
          <span className="ml-3 truncate text-xs font-medium text-slate-300">
            {MARKETING_HERO_DEMO.windowTitle}
          </span>
        </div>

        {/* Header pills（复刻 InterviewHeader 状态行） */}
        <div className="flex items-center justify-between gap-2 border-b border-white/[0.06] px-4 py-2">
          <div className="flex items-center gap-1.5 overflow-hidden">
            <HeaderPill tone="brand">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#5BB8D0]" />
              {MARKETING_HERO_DEMO.statusPill}
            </HeaderPill>
            <HeaderPill key={questionPillText}>{questionPillText}</HeaderPill>
            <AnimatePresence>
              {showFollowUpPill ? (
                <HeaderPill tone="amber">
                  {MARKETING_HERO_DEMO.followUpPill}
                </HeaderPill>
              ) : null}
              {showScorePill ? (
                <HeaderPill key={scorePillText} tone="brand">
                  {scorePillText}
                </HeaderPill>
              ) : null}
            </AnimatePresence>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <span className="hidden items-center gap-1 rounded-md border border-white/10 bg-white/[0.05] px-1.5 py-0.5 text-[10px] text-slate-400 sm:inline-flex">
              <Lightbulb className="h-3 w-3" />
              构思板
            </span>
            <span className="hidden items-center gap-1 rounded-md border border-white/10 bg-white/[0.05] px-1.5 py-0.5 text-[10px] text-slate-400 sm:inline-flex">
              <Camera className="h-3 w-3" />
              摄像头
            </span>
            <span className="inline-flex items-center rounded-md border border-red-500/30 bg-red-900/20 px-1.5 py-0.5 text-[10px] text-red-300">
              结束面试
            </span>
          </div>
        </div>

        {/* Chat area（底部锚定，新消息把旧消息平滑上推；高度由窗框比例自适应） */}
        <div className="relative min-h-0 flex-1">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={cycle}
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="flex h-full flex-col justify-end gap-3 overflow-hidden px-4 py-4"
            >
              {SCRIPT.slice(0, visibleCount).map((step, index) => (
                <DemoBubble
                  key={`${cycle}-${step.id}`}
                  step={step}
                  isLatest={index === visibleCount - 1}
                  animated={!reducedMotion}
                />
              ))}
            </motion.div>
          </AnimatePresence>

          {/* 顶部渐隐遮罩：旧消息滑出屏时柔和消失 */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-[#0D0F1A] to-transparent"
            aria-hidden="true"
          />

          {/* Camera PIP（复刻 InterviewCameraOverlay） */}
          <div className="absolute right-3 top-3 w-28 overflow-hidden rounded-lg border border-white/15 bg-black/70 shadow-lg backdrop-blur-sm">
            <div className="flex h-16 items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900">
              <div className="h-8 w-8 rounded-full bg-gradient-to-br from-[#5BB8D0]/40 to-[#3996AE]/40" />
            </div>
            <div className="flex items-center gap-1 border-t border-white/10 px-1.5 py-1">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-500" />
              <span className="truncate text-[9px] text-slate-300">
                {MARKETING_HERO_DEMO.cameraLabel}
              </span>
            </div>
          </div>
        </div>

        {/* Composer bar（复刻 SmartComposer） */}
        <div className="border-t border-white/[0.08] bg-white/[0.02] px-4 py-3">
          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2">
            <Plus className="h-4 w-4 shrink-0 text-slate-500" />
            <span className="flex-1 truncate text-xs text-slate-500">
              {MARKETING_HERO_DEMO.composerPlaceholder}
            </span>
            <Mic className="h-4 w-4 shrink-0 text-slate-400" />
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#5BB8D0] to-[#3996AE]">
              <Send className="h-3.5 w-3.5 text-white" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

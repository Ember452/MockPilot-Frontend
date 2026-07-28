import { motion } from "framer-motion";
import { Database, FileText, Radar, MessageSquare } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useRef, useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import type { IntroHighlight } from "@/components/interview/intro/introCopy";

type InterviewIntroHighlightsProps = {
  highlights: IntroHighlight[];
};

// 按顺序为四张特性卡片匹配图标，统一使用品牌青渐变图标块
const HIGHLIGHT_ICONS: LucideIcon[] = [
  FileText,
  MessageSquare,
  Radar,
  Database,
];

export default function InterviewIntroHighlights({
  highlights,
}: InterviewIntroHighlightsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {highlights.map((highlight, index) => {
        const Icon = HIGHLIGHT_ICONS[index] ?? FileText;
        return (
          <FeatureCard
            key={highlight.title}
            index={index}
            title={highlight.title}
            description={highlight.description}
            Icon={Icon}
          />
        );
      })}
    </div>
  );
}

type FeatureCardProps = {
  index: number;
  title: string;
  description: string;
  Icon: LucideIcon;
};

function FeatureCard({ index, title, description, Icon }: FeatureCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  // 鼠标跟随光斑位置（相对卡片左上角），驱动 radial-gradient
  const [spot, setSpot] = useState({ x: "50%", y: "50%" });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setSpot({
      x: `${e.clientX - rect.left}px`,
      y: `${e.clientY - rect.top}px`,
    });
  };

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay: index * 0.1, ease: "easeOut" }}
      onMouseMove={handleMouseMove}
      style={{ "--mx": spot.x, "--my": spot.y } as CSSProperties}
      className={cn(
        "group relative overflow-hidden rounded-2xl p-px",
        "transition-transform duration-300 hover:-translate-y-1",
      )}
    >
      {/* 渐变发光边框层（hover 时变亮） */}
      <div
        aria-hidden="true"
        className="absolute inset-0 rounded-2xl opacity-60 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            "linear-gradient(135deg, hsl(var(--brand-from) / 0.6), hsl(var(--brand-to) / 0.6))",
        }}
      />
      {/* 鼠标跟随光斑（边框层之上、内容层之下） */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(260px circle at var(--mx) var(--my), hsl(var(--brand-from) / 0.25), transparent 55%)",
        }}
      />
      {/* 角落发光晕 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-10 h-24 w-24 rounded-full bg-brand-from/20 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
      />

      {/* 内容层（盖在边框之上，留出 1px 渐变边框） */}
      <div className="relative h-full rounded-[15px] bg-white/80 p-5 backdrop-blur-xl dark:bg-card/80">
        <div className="relative flex items-start gap-4">
          {/* 品牌青渐变图标块 */}
          <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-from to-brand-to text-white shadow-md shadow-brand-to/30 transition-transform duration-300 group-hover:scale-110">
            <Icon className="h-5 w-5" />
          </div>
          <div className="min-w-0 space-y-1">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {title}
            </p>
            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {description}
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  BarChart3,
  Coins,
  Globe,
  Loader2,
  RefreshCcw,
  Wand2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ragMetricsService } from "@/services/ragMetricsService";
import { RAG_STAGE_LABELS } from "@/types/rag";
import type { RagMetricsSummary } from "@/types/rag";
import { cn } from "@/lib/utils";

const DAY_OPTIONS = [7, 14, 30] as const;

const formatPercent = (rate: number) => `${(rate * 100).toFixed(1)}%`;

const formatTokens = (total: number) => {
  if (total >= 1_000_000) return `${(total / 1_000_000).toFixed(2)}M`;
  if (total >= 1_000) return `${(total / 1_000).toFixed(1)}K`;
  return String(total);
};

/** 汇总指标卡片 */
function SummaryCard({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: typeof Activity;
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 p-4">
      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 dark:bg-primary/20">
          <Icon className="h-3.5 w-3.5 text-primary" />
        </span>
        {label}
      </div>
      <p className="mt-2 text-2xl font-semibold text-slate-800 dark:text-slate-100">
        {value}
      </p>
      {hint ? (
        <p className="mt-0.5 text-[11px] text-slate-400 dark:text-slate-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** 阶段耗时条形图（avg 实心 + p95 刻度） */
function StageBarChart({ stages }: { stages: RagMetricsSummary["stages"] }) {
  const ordered = Object.keys(RAG_STAGE_LABELS)
    .filter((stage) => stages[stage])
    .map((stage) => ({ stage, ...stages[stage] }));
  if (ordered.length === 0) {
    return (
      <p className="py-8 text-center text-xs text-slate-400 dark:text-slate-500">
        暂无阶段耗时数据
      </p>
    );
  }
  const maxMs = Math.max(...ordered.map((item) => item.p95Ms), 1);
  return (
    <div className="space-y-3">
      {ordered.map((item) => (
        <div key={item.stage} className="flex items-center gap-3">
          <span className="w-20 shrink-0 text-right text-xs text-slate-500 dark:text-slate-400">
            {RAG_STAGE_LABELS[item.stage] ?? item.stage}
          </span>
          <div className="relative h-4 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand-from to-brand-to transition-all"
              style={{ width: `${Math.max((item.avgMs / maxMs) * 100, 1.5)}%` }}
            />
            {/* p95 刻度线 */}
            <span
              className="absolute top-0 h-full w-0.5 bg-slate-400/70 dark:bg-slate-300/50"
              style={{ left: `${Math.min((item.p95Ms / maxMs) * 100, 99.5)}%` }}
              title={`p95 ${item.p95Ms}ms`}
            />
          </div>
          <span className="w-28 shrink-0 text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {item.avgMs}ms / p95 {item.p95Ms}ms
          </span>
        </div>
      ))}
    </div>
  );
}

/** 近 N 天调用量趋势（SVG 柱状，悬停显示 token） */
function DailyTrendChart({ daily }: { daily: RagMetricsSummary["daily"] }) {
  if (daily.length === 0) {
    return (
      <p className="py-8 text-center text-xs text-slate-400 dark:text-slate-500">
        窗口期内暂无调用记录
      </p>
    );
  }
  const maxCalls = Math.max(...daily.map((point) => point.calls), 1);
  return (
    <div className="flex items-end gap-1.5 overflow-x-auto pb-1" style={{ height: 148 }}>
      {daily.map((point) => (
        <div
          key={point.date}
          className="group flex min-w-[28px] flex-1 flex-col items-center justify-end gap-1"
          title={`${point.date}：${point.calls} 次调用，${point.tokens} tokens`}
        >
          <span className="text-[10px] tabular-nums text-slate-400 opacity-0 transition-opacity group-hover:opacity-100">
            {point.calls}
          </span>
          <div
            className="w-full max-w-[36px] rounded-t-md bg-gradient-to-t from-brand-from/70 to-brand-to/70 transition-colors group-hover:from-brand-from group-hover:to-brand-to"
            style={{ height: `${Math.max((point.calls / maxCalls) * 100, 4)}px` }}
          />
          <span className="whitespace-nowrap text-[10px] text-slate-400 dark:text-slate-500">
            {point.date.slice(5)}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function KnowledgeDashboardPage() {
  const [days, setDays] = useState<number>(7);

  const summaryQuery = useQuery({
    queryKey: ["rag-metrics-summary", days],
    queryFn: () => ragMetricsService.getSummary(days),
  });
  const summary = summaryQuery.data;

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-5xl px-6 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="flex items-center gap-2 text-xl font-semibold text-slate-800 dark:text-slate-100">
              <BarChart3 className="h-5 w-5 text-primary" />
              RAG 观测看板
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              知识库对话链路的调用量、阶段耗时与 token 成本（数据留档 30 天）
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-full border border-slate-200 dark:border-white/10 p-0.5">
              {DAY_OPTIONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setDays(option)}
                  className={cn(
                    "rounded-full px-3 py-1 text-xs transition-colors",
                    days === option
                      ? "bg-brand-from/10 font-medium text-brand-to dark:bg-brand-from/15 dark:text-brand-from"
                      : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200",
                  )}
                >
                  近 {option} 天
                </button>
              ))}
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              onClick={() => void summaryQuery.refetch()}
              disabled={summaryQuery.isFetching}
              title="刷新"
            >
              {summaryQuery.isFetching ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCcw className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>

        {summaryQuery.isLoading ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-24 rounded-xl" />
              ))}
            </div>
            <Skeleton className="h-52 rounded-xl" />
            <Skeleton className="h-52 rounded-xl" />
          </div>
        ) : summaryQuery.isError ? (
          <div className="rounded-xl border border-dashed border-slate-300 dark:border-white/15 py-16 text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              看板数据加载失败，请稍后重试
            </p>
            <Button
              variant="outline"
              className="mt-4 rounded-full"
              onClick={() => void summaryQuery.refetch()}
            >
              重新加载
            </Button>
          </div>
        ) : summary ? (
          <div className="space-y-4">
            {/* 汇总卡片 */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <SummaryCard
                icon={Activity}
                label="调用量"
                value={String(summary.totalCalls)}
                hint={`近 ${days} 天知识库对话轮次`}
              />
              <SummaryCard
                icon={Globe}
                label="联网降级率"
                value={formatPercent(summary.webSearchRate)}
                hint={`rerank 降级率 ${formatPercent(summary.rerankFallbackRate)}`}
              />
              <SummaryCard
                icon={Wand2}
                label="查询改写率"
                value={formatPercent(summary.rewriteRate)}
                hint="多轮对话中改写生效占比"
              />
              <SummaryCard
                icon={Coins}
                label="Token 消耗"
                value={formatTokens(summary.tokenTotal)}
                hint={`估算值占比 ${formatPercent(summary.tokenEstimatedRate)}`}
              />
            </div>

            {/* 阶段耗时 */}
            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 p-4">
              <h2 className="mb-4 text-sm font-medium text-slate-700 dark:text-slate-200">
                阶段平均耗时（竖线为 p95）
              </h2>
              <StageBarChart stages={summary.stages} />
            </div>

            {/* 近 N 天趋势 */}
            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 p-4">
              <h2 className="mb-4 text-sm font-medium text-slate-700 dark:text-slate-200">
                近 {days} 天调用趋势（悬停查看 token）
              </h2>
              <DailyTrendChart daily={summary.daily} />
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

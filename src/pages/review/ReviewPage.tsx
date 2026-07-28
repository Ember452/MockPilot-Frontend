import { useMemo, useState } from "react";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Circle,
  GraduationCap,
  Loader2,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/hooks/use-toast";
import { reviewService } from "@/services/reviewService";
import { REVIEW_SEVERITY_LABELS } from "@/types/review";
import type { ReviewItem, ReviewScorePoint, ReviewWeakPointAgg } from "@/types/review";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 50;

const STATUS_TABS = [
  { value: undefined, label: "全部" },
  { value: 0, label: "待复习" },
  { value: 1, label: "已掌握" },
] as const;

const SEVERITY_STYLES: Record<number, string> = {
  3: "border-red-200 bg-red-50 text-red-600 dark:border-red-500/30 dark:bg-red-900/20 dark:text-red-400",
  2: "border-amber-200 bg-amber-50 text-amber-600 dark:border-amber-500/30 dark:bg-amber-900/20 dark:text-amber-400",
  1: "border-slate-200 bg-slate-50 text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400",
};

const formatDate = (value?: string | null) => {
  if (!value) return "--";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "--"
    : `${date.getMonth() + 1}/${date.getDate()}`;
};

/** 分数折线（SVG）：面试分 + 简历分双折线，纵轴 0~100 */
function ScoreTrendChart({ points }: { points: ReviewScorePoint[] }) {
  const width = 560;
  const height = 160;
  const padding = { top: 12, right: 12, bottom: 24, left: 30 };
  const plotW = width - padding.left - padding.right;
  const plotH = height - padding.top - padding.bottom;

  if (points.length === 0) {
    return (
      <p className="py-8 text-center text-xs text-slate-400 dark:text-slate-500">
        暂无已完成的面试记录
      </p>
    );
  }

  const xOf = (idx: number) =>
    padding.left + (points.length === 1 ? plotW / 2 : (idx / (points.length - 1)) * plotW);
  const yOf = (score: number) =>
    padding.top + plotH - (Math.max(0, Math.min(100, score)) / 100) * plotH;

  const buildPath = (selector: (p: ReviewScorePoint) => number | null) =>
    points
      .map((p, idx) => {
        const score = selector(p);
        return typeof score === "number" ? `${xOf(idx)},${yOf(score)}` : null;
      })
      .filter(Boolean)
      .join(" ");

  const interviewPath = buildPath((p) => p.interviewScore);
  const resumePath = buildPath((p) => p.resumeScore);

  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="min-w-[480px] w-full">
        {/* 网格线 */}
        {[0, 25, 50, 75, 100].map((score) => (
          <g key={score}>
            <line
              x1={padding.left}
              x2={width - padding.right}
              y1={yOf(score)}
              y2={yOf(score)}
              className="stroke-slate-200 dark:stroke-white/10"
              strokeWidth={score === 0 ? 1 : 0.5}
            />
            <text
              x={padding.left - 6}
              y={yOf(score) + 3}
              textAnchor="end"
              className="fill-slate-400 dark:fill-slate-500 text-[9px]"
            >
              {score}
            </text>
          </g>
        ))}
        {interviewPath && (
          <polyline
            points={interviewPath}
            fill="none"
            className="stroke-primary"
            strokeWidth={2}
            strokeLinejoin="round"
          />
        )}
        {resumePath && (
          <polyline
            points={resumePath}
            fill="none"
            className="stroke-emerald-500"
            strokeWidth={1.5}
            strokeDasharray="4 3"
            strokeLinejoin="round"
          />
        )}
        {points.map((p, idx) => (
          <g key={`${p.sessionId}-${idx}`}>
            {typeof p.interviewScore === "number" && (
              <circle cx={xOf(idx)} cy={yOf(p.interviewScore)} r={3} className="fill-primary">
                <title>{`面试分 ${p.interviewScore}`}</title>
              </circle>
            )}
            <text
              x={xOf(idx)}
              y={height - 6}
              textAnchor="middle"
              className="fill-slate-400 dark:fill-slate-500 text-[9px]"
            >
              {formatDate(p.startTime)}
            </text>
          </g>
        ))}
      </svg>
      <div className="mt-1 flex items-center gap-4 text-[11px] text-slate-500 dark:text-slate-400">
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded bg-primary" />
          面试得分
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded bg-emerald-500" />
          简历得分
        </span>
      </div>
    </div>
  );
}

/** 顽固弱项排行 */
function WeakPointRanking({ weakPoints }: { weakPoints: ReviewWeakPointAgg[] }) {
  if (weakPoints.length === 0) {
    return (
      <p className="py-8 text-center text-xs text-slate-400 dark:text-slate-500">
        暂无弱项数据，先生成复习清单吧
      </p>
    );
  }
  return (
    <div className="space-y-2">
      {weakPoints.slice(0, 8).map((point) => (
        <div
          key={point.knowledgePoint}
          className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 dark:border-white/10 bg-slate-50/60 dark:bg-white/5 px-3 py-2"
        >
          <div className="flex min-w-0 items-center gap-2">
            {point.stubborn && (
              <span className="shrink-0 rounded-full bg-red-100 dark:bg-red-900/30 px-1.5 py-0.5 text-[10px] font-medium text-red-600 dark:text-red-400">
                顽固
              </span>
            )}
            <span className="truncate text-sm text-slate-700 dark:text-slate-300">
              {point.knowledgePoint}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span>出现 {point.occurrences} 次</span>
            <span
              className={cn(
                "font-medium",
                point.masteryRate >= 1
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-slate-600 dark:text-slate-300",
              )}
            >
              掌握 {Math.round(point.masteryRate * 100)}%
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

/** 单条复习条目卡片 */
function ReviewItemCard({
  item,
  onToggle,
  isToggling,
}: {
  item: ReviewItem;
  onToggle: (item: ReviewItem) => void;
  isToggling: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const mastered = item.status === 1;
  const kbRefs = item.kbRefs ?? [];

  return (
    <div
      className={cn(
        "rounded-xl border p-4 transition-colors",
        mastered
          ? "border-emerald-100 bg-emerald-50/40 dark:border-emerald-500/20 dark:bg-emerald-900/10"
          : "border-slate-200 bg-white dark:border-white/10 dark:bg-white/5",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "rounded-full border px-2 py-0.5 text-[10px] font-medium",
                SEVERITY_STYLES[item.severity] ?? SEVERITY_STYLES[2],
              )}
            >
              {REVIEW_SEVERITY_LABELS[item.severity] ?? "一般"}
            </span>
            <span
              className={cn(
                "text-sm font-medium",
                mastered
                  ? "text-slate-400 line-through dark:text-slate-500"
                  : "text-slate-800 dark:text-slate-200",
              )}
            >
              {item.knowledgePoint}
            </span>
          </div>
          {item.suggestion ? (
            <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">
              {item.suggestion}
            </p>
          ) : null}
        </div>
        <button
          onClick={() => onToggle(item)}
          disabled={isToggling}
          className={cn(
            "flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors",
            mastered
              ? "border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-emerald-500/30 dark:bg-emerald-900/20 dark:text-emerald-400"
              : "border-slate-200 text-slate-500 hover:border-emerald-200 hover:text-emerald-600 dark:border-white/10 dark:text-slate-400",
          )}
        >
          {mastered ? (
            <CheckCircle2 className="h-3.5 w-3.5" />
          ) : (
            <Circle className="h-3.5 w-3.5" />
          )}
          {mastered ? "已掌握" : "标记掌握"}
        </button>
      </div>

      {kbRefs.length > 0 && (
        <div className="mt-3">
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors"
          >
            <BookOpen className="h-3 w-3" />
            知识库参考 {kbRefs.length} 条
            <ChevronDown
              className={cn("h-3 w-3 transition-transform", expanded && "rotate-180")}
            />
          </button>
          {expanded && (
            <div className="mt-2 space-y-2">
              {kbRefs.map((ref, idx) => (
                <div
                  key={`${ref.docId}-${idx}`}
                  className="rounded-md border border-slate-100 dark:border-white/10 bg-slate-50 dark:bg-white/5 p-2"
                >
                  <div className="mb-1 truncate text-xs font-medium text-primary">
                    [{idx + 1}] {ref.fileName || "未知文档"}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3">
                    {ref.snippet}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function ReviewPage() {
  const [statusFilter, setStatusFilter] = useState<number | undefined>(undefined);
  const queryClient = useQueryClient();

  const itemsQuery = useInfiniteQuery({
    queryKey: ["review-items", statusFilter],
    queryFn: ({ pageParam }) =>
      reviewService.getItems({
        status: statusFilter,
        pageNum: pageParam,
        pageSize: PAGE_SIZE,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const current = Number(lastPage.current) || 1;
      const size = Number(lastPage.size) || PAGE_SIZE;
      const totalPages = Math.ceil(Number(lastPage.total) / size);
      return current < totalPages ? current + 1 : undefined;
    },
  });

  const growthQuery = useQuery({
    queryKey: ["review-growth"],
    queryFn: () => reviewService.getGrowth(),
  });

  const toggleMutation = useMutation({
    mutationFn: (item: ReviewItem) =>
      reviewService.updateStatus(item.id, item.status === 1 ? 0 : 1),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["review-items"] });
      queryClient.invalidateQueries({ queryKey: ["review-growth"] });
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "状态更新失败",
        description: error instanceof Error ? error.message : "请稍后重试",
      });
    },
  });

  const items = useMemo(
    () => itemsQuery.data?.pages.flatMap((page) => page.records) ?? [],
    [itemsQuery.data],
  );

  // 按严重度分组（严重 → 一般 → 轻微）
  const groups = useMemo(() => {
    return [3, 2, 1]
      .map((severity) => ({
        severity,
        items: items.filter((item) => item.severity === severity),
      }))
      .filter((group) => group.items.length > 0);
  }, [items]);

  const pendingCount = items.filter((item) => item.status === 0).length;

  return (
    <div className="h-full overflow-y-auto bg-slate-50/60 dark:bg-transparent">
      <div className="mx-auto max-w-6xl space-y-6 px-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-semibold text-slate-900 dark:text-slate-200">
              <GraduationCap className="h-6 w-6 text-primary" />
              复习中心
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              汇总面试弱项与成长轨迹，
              {pendingCount > 0 ? `还有 ${pendingCount} 个知识点待复习` : "所有弱项都已掌握"}
            </p>
          </div>
          <div className="flex items-center gap-1 rounded-full border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 p-1">
            {STATUS_TABS.map((tab) => (
              <Button
                key={tab.label}
                size="sm"
                variant="ghost"
                className={cn(
                  "h-7 rounded-full px-3 text-xs",
                  statusFilter === tab.value
                    ? "bg-primary/10 text-primary hover:bg-primary/15"
                    : "text-slate-500 dark:text-slate-400",
                )}
                onClick={() => setStatusFilter(tab.value)}
              >
                {tab.label}
              </Button>
            ))}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-5">
          {/* 弱项清单 */}
          <div className="space-y-4 lg:col-span-3">
            {itemsQuery.isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((idx) => (
                  <Skeleton key={idx} className="h-24 w-full rounded-xl" />
                ))}
              </div>
            ) : itemsQuery.isError ? (
              <Card className="border-red-100 bg-red-50 p-5 text-sm text-red-600 dark:border-red-500/30 dark:bg-red-900/20 dark:text-red-400">
                复习清单加载失败，请稍后重试
              </Card>
            ) : items.length === 0 ? (
              <Card className="border-slate-200 dark:border-white/10 p-8 text-center">
                <GraduationCap className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600" />
                <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                  暂无复习条目，完成面试后在报告详情页点击“生成复习清单”
                </p>
              </Card>
            ) : (
              groups.map((group) => (
                <div key={group.severity} className="space-y-2">
                  <div className="text-xs font-medium text-slate-400 dark:text-slate-500">
                    {REVIEW_SEVERITY_LABELS[group.severity]}（{group.items.length}）
                  </div>
                  {group.items.map((item) => (
                    <ReviewItemCard
                      key={item.id}
                      item={item}
                      onToggle={(target) => toggleMutation.mutate(target)}
                      isToggling={
                        toggleMutation.isPending &&
                        toggleMutation.variables?.id === item.id
                      }
                    />
                  ))}
                </div>
              ))
            )}
            {itemsQuery.hasNextPage && (
              <div className="flex justify-center pt-1">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-full"
                  disabled={itemsQuery.isFetchingNextPage}
                  onClick={() => itemsQuery.fetchNextPage()}
                >
                  {itemsQuery.isFetchingNextPage && (
                    <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  )}
                  加载更多
                </Button>
              </div>
            )}
          </div>

          {/* 成长曲线 */}
          <div className="space-y-6 lg:col-span-2">
            <Card className="border-slate-200 dark:border-white/10 p-5">
              <div className="mb-3 flex items-center gap-2 text-sm font-medium text-slate-800 dark:text-slate-200">
                <TrendingUp className="h-4 w-4 text-primary" />
                分数成长曲线
              </div>
              {growthQuery.isLoading ? (
                <div className="flex h-40 items-center justify-center">
                  <Loader2 className="h-5 w-5 animate-spin text-primary/60" />
                </div>
              ) : (
                <ScoreTrendChart points={growthQuery.data?.scoreTrend ?? []} />
              )}
            </Card>
            <Card className="border-slate-200 dark:border-white/10 p-5">
              <div className="mb-3 text-sm font-medium text-slate-800 dark:text-slate-200">
                弱项知识点排行
              </div>
              {growthQuery.isLoading ? (
                <div className="space-y-2">
                  {[1, 2, 3].map((idx) => (
                    <Skeleton key={idx} className="h-9 w-full rounded-lg" />
                  ))}
                </div>
              ) : (
                <WeakPointRanking weakPoints={growthQuery.data?.weakPoints ?? []} />
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

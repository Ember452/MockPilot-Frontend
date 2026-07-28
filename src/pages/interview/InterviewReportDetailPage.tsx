import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, FileSearch, GraduationCap, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import InterviewQaReplayCard from "@/components/interview/report/InterviewQaReplayCard";
import { ROUTES } from "@/lib/constants";
import {
  buildReportSearch,
  getReportSessionIdFromLocation,
} from "@/lib/interviewReportRoute";
import { useInterviewReportData } from "@/hooks/interview/report/useInterviewReportData";
import { reviewService } from "@/services/reviewService";
import { useKnowledgeBases } from "@/hooks/knowledge/useKnowledgeBases";
import { toast } from "@/hooks/use-toast";

const scoreText = (value: number | null) =>
  typeof value === "number" && Number.isFinite(value) ? `${value}` : "--";

export default function InterviewReportDetailPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const reportSessionId = getReportSessionIdFromLocation(location);
  const [isGenerating, setIsGenerating] = useState(false);
  // "" = 默认取第一个知识库；"none" = 不关联
  const [selectedKb, setSelectedKb] = useState<string>("");

  const { knowledgeBases } = useKnowledgeBases({
    enabled: Boolean(reportSessionId),
  });
  const kbSelectValue =
    selectedKb || (knowledgeBases[0] ? String(knowledgeBases[0].id) : "none");
  const effectiveKbId =
    kbSelectValue === "none" ? undefined : Number(kbSelectValue);

  const {
    isRecordLoading,
    recordError,
    resumeScore,
    interviewScore,
    compositeScore,
    qaReviews,
    reviewFeedback,
  } = useInterviewReportData(reportSessionId);

  const reportBackLink = `${ROUTES.interviewReport}${buildReportSearch(reportSessionId)}`;

  // 生成复习清单（后端幂等：已生成直接返回）后跳转复习中心
  const handleGenerateReview = async () => {
    if (!reportSessionId || isGenerating) return;
    setIsGenerating(true);
    try {
      const result = await reviewService.generate(reportSessionId, effectiveKbId);
      const backfilled = result.refsBackfilled ?? 0;
      toast({
        variant: "success",
        title: result.generated ? "复习清单已生成" : "复习清单已存在",
        description:
          !result.generated && backfilled > 0
            ? `已为 ${backfilled} 个弱项补充知识库参考`
            : `共 ${result.itemCount} 个弱项知识点`,
      });
      navigate(ROUTES.review);
    } catch (error) {
      console.error("Failed to generate review items:", error);
      toast({
        variant: "destructive",
        title: "生成失败",
        description: error instanceof Error ? error.message : "请稍后重试",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto bg-slate-50/60 dark:bg-transparent">
      <div className="mx-auto max-w-6xl space-y-6 px-6 py-8">
        <Card className="border-slate-200 dark:border-white/10 p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center rounded-full border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 px-3 py-1 text-xs text-slate-500 dark:text-slate-400">
                复盘模式
              </div>
              <h1 className="text-3xl font-semibold text-slate-900 dark:text-slate-200">
                报告详情
              </h1>
              <p className="text-base leading-7 text-slate-600 dark:text-slate-400">
                字号已放大，适合逐题复盘与讲评演练。
              </p>
            </div>
            <Button asChild variant="outline" className="rounded-full">
              <Link
                to={reportBackLink}
                state={
                  reportSessionId ? { sessionId: reportSessionId } : undefined
                }
              >
                <ArrowLeft className="mr-1.5 h-4 w-4" />
                返回报告总览
              </Link>
            </Button>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 px-4 py-3">
              <div className="text-sm text-slate-500 dark:text-slate-400">简历得分</div>
              <div className="mt-1 text-2xl font-semibold text-slate-900 dark:text-slate-200">
                {scoreText(resumeScore)}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 px-4 py-3">
              <div className="text-sm text-slate-500 dark:text-slate-400">面试得分</div>
              <div className="mt-1 text-2xl font-semibold text-slate-900 dark:text-slate-200">
                {scoreText(interviewScore)}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 px-4 py-3">
              <div className="text-sm text-slate-500 dark:text-slate-400">综合得分</div>
              <div className="mt-1 text-2xl font-semibold text-slate-900 dark:text-slate-200">
                {scoreText(compositeScore)}
              </div>
            </div>
          </div>
        </Card>

        {!reportSessionId ? (
          <Card className="border-amber-100 bg-amber-50 p-5 text-amber-700 dark:border-amber-500/30 dark:bg-amber-900/20 dark:text-amber-400">
            未获取到会话 ID，请从面试报告页进入详情页。
          </Card>
        ) : null}

        {reviewFeedback.overallComment ? (
          <Card className="border-slate-200 dark:border-white/10 p-6">
            <div className="flex items-center gap-2 text-base font-medium text-slate-900 dark:text-slate-200">
              <FileSearch className="h-4 w-4 text-slate-500 dark:text-slate-400" />
              面试官总评
            </div>
            <p className="mt-3 text-base leading-8 text-slate-600 dark:text-slate-400">
              {reviewFeedback.overallComment}
            </p>
          </Card>
        ) : null}

        <InterviewQaReplayCard
          qaReviews={qaReviews}
          isRecordLoading={isRecordLoading}
          recordError={recordError}
          variant="detail"
        />

        {reportSessionId ? (
          <Card className="border-slate-200 dark:border-white/10 p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-base font-medium text-slate-900 dark:text-slate-200">
                  <GraduationCap className="h-4 w-4 text-primary" />
                  弱项复习
                </div>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  基于本场面试反馈提取薄弱知识点，生成可追踪的复习清单
                  {knowledgeBases.length > 0 ? "；关联知识库可附带参考片段" : ""}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {knowledgeBases.length > 0 && (
                  <select
                    value={kbSelectValue}
                    onChange={(e) => setSelectedKb(e.target.value)}
                    disabled={isGenerating}
                    className="h-9 rounded-full border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 px-3 text-xs text-slate-600 dark:text-slate-300 outline-none focus:border-primary/50"
                  >
                    {knowledgeBases.map((kb) => (
                      <option key={kb.id} value={String(kb.id)}>
                        关联：{kb.name}
                      </option>
                    ))}
                    <option value="none">不关联知识库</option>
                  </select>
                )}
                <Button
                  className="rounded-full"
                  onClick={handleGenerateReview}
                  disabled={isGenerating}
                >
                  {isGenerating ? (
                    <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                  ) : (
                    <GraduationCap className="mr-1.5 h-4 w-4" />
                  )}
                  生成复习清单
                </Button>
              </div>
            </div>
          </Card>
        ) : null}
      </div>
    </div>
  );
}

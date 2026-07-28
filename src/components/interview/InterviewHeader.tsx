import { NotebookPen, Video, VideoOff } from "lucide-react";
import { Button } from "@/components/ui/button";

type InterviewHeaderProps = {
  isReady: boolean;
  currentQuestionNumber: string | null;
  isCurrentQuestionFollowUp: boolean;
  currentFollowUpCount: number;
  isInterviewFinished: boolean;
  totalInterviewScore: number | null;
  isCameraOpen: boolean;
  isEndingInterview: boolean;
  onToggleCamera: () => void;
  onOpenSketchpad: () => void;
  onEndInterview: () => void;
};

export default function InterviewHeader({
  isReady,
  currentQuestionNumber,
  isCurrentQuestionFollowUp,
  currentFollowUpCount,
  isInterviewFinished,
  totalInterviewScore,
  isCameraOpen,
  isEndingInterview,
  onToggleCamera,
  onOpenSketchpad,
  onEndInterview,
}: InterviewHeaderProps) {
  return (
    <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white/70 dark:bg-white/5 dark:border-white/10 px-6 py-4 backdrop-blur-sm">
      <div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-200">
          Java 高级开发工程师模拟面试室
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">实时面试练习</p>
      </div>
      <div className="flex items-center gap-3">
        <div className="rounded-full border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 px-3 py-1 text-xs text-slate-500 dark:text-slate-400">
          {isReady ? "面试进行中" : "待上传简历"}
        </div>
        {currentQuestionNumber && !isInterviewFinished ? (
          <div className="rounded-full border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 px-3 py-1 text-xs text-slate-500 dark:text-slate-400">
            当前题号：{currentQuestionNumber}
          </div>
        ) : null}
        {isCurrentQuestionFollowUp && !isInterviewFinished ? (
          <div className="rounded-full border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-900/20 px-3 py-1 text-xs text-amber-700 dark:text-amber-400">
            第 {currentFollowUpCount} 次追问
          </div>
        ) : null}
        {totalInterviewScore !== null ? (
          <div className="rounded-full border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 px-3 py-1 text-xs text-slate-500 dark:text-slate-400">
            当前总分：{totalInterviewScore}
          </div>
        ) : null}
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="btn-glass"
            onClick={onOpenSketchpad}
          >
            <NotebookPen className="mr-2 h-4 w-4" />
            构思板
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="btn-glass"
            onClick={onToggleCamera}
          >
            {isCameraOpen ? (
              <Video className="mr-2 h-4 w-4" />
            ) : (
              <VideoOff className="mr-2 h-4 w-4" />
            )}
            {isCameraOpen ? "关闭摄像头" : "开启摄像头"}
          </Button>
          <Button
            variant="destructive"
            size="sm"
            className="btn-glass btn-glass--danger"
            disabled={isEndingInterview}
            onClick={onEndInterview}
          >
            {isEndingInterview ? "处理中..." : "结束面试"}
          </Button>
        </div>
      </div>
    </div>
  );
}

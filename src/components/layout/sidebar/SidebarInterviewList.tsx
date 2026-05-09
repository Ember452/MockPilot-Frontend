import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import type { InterviewRecordResult } from "@/services/interviewService";
import { ROUTES } from "@/lib/constants";

type SidebarInterviewListProps = {
  records: InterviewRecordResult[];
  activePathname: string;
  activeSessionId: string | null;
  hasNextPage: boolean | undefined;
  isFetchingNextPage: boolean;
  onOpenRecord: (sessionId: string) => void;
  onDeleteRecord: (sessionId: string) => void;
};

const formatDate = (value?: string | null) => {
  if (!value) return "Unknown date";

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }
  return parsed.toLocaleDateString();
};

const formatScore = (value?: number | null) => {
  if (typeof value !== "number" || Number.isNaN(value)) return "--";
  return String(value);
};

export default function SidebarInterviewList({
  records,
  activePathname,
  activeSessionId,
  hasNextPage,
  isFetchingNextPage,
  onOpenRecord,
  onDeleteRecord,
}: SidebarInterviewListProps) {
  return (
    <>
      {records.map((record) => {
        const isActive =
          activePathname.startsWith(ROUTES.interviewReport) &&
          activeSessionId === record.sessionId;

        return (
          <div key={record.sessionId} className="group relative">
            <Button
              variant={isActive ? "secondary" : "ghost"}
              className="mb-1 h-auto w-full justify-start rounded-xl py-2 pr-8 px-3 text-left font-normal hover:bg-slate-100 dark:hover:bg-white/10"
              onClick={() => onOpenRecord(record.sessionId)}
            >
              <div className="flex w-full flex-col gap-0.5 overflow-hidden">
                <span className="truncate text-sm font-medium text-slate-700 dark:text-slate-300">
                  {record.interviewDirection || "面试记录"}
                </span>
                <span className="truncate text-[10px] text-slate-400 dark:text-slate-500">
                  {formatDate(record.startTime || record.createTime)} · 得分{" "}
                  {formatScore(record.interviewScore)}
                </span>
              </div>
            </Button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDeleteRecord(record.sessionId);
              }}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-red-100 dark:hover:bg-red-900/30 text-slate-400 hover:text-red-500 dark:text-slate-500 dark:hover:text-red-400 transition-all"
              title="删除此面试记录"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}

      {isFetchingNextPage ? (
        <div className="py-2 text-center text-xs text-slate-400 dark:text-slate-500">加载中...</div>
      ) : null}

      {!hasNextPage && records.length > 0 ? (
        <div className="py-2 text-center text-xs text-slate-300 dark:text-slate-600">
          没有更多了
        </div>
      ) : null}

      {!isFetchingNextPage && records.length === 0 ? (
        <div className="py-4 text-center text-xs text-slate-400 dark:text-slate-500">
          暂无面试记录
        </div>
      ) : null}
    </>
  );
}

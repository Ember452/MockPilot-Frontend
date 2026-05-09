import { useState, useCallback, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { SlidersHorizontal, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ROUTES } from "@/lib/constants";
import {
  buildReportSearch,
  getReportSessionIdFromLocation,
} from "@/lib/interviewReportRoute";
import SidebarInterviewList from "@/components/layout/sidebar/SidebarInterviewList";
import SidebarSessionList from "@/components/layout/sidebar/SidebarSessionList";
import { ConfirmDialog } from "@/components/layout/sidebar/ConfirmDialog";
import { useSidebarHistoryController } from "@/hooks/layout/useSidebarHistoryController";

type SidebarHistoryProps = {
  isCollapsed?: boolean;
  searchQuery?: string;
};

export default function SidebarHistory({ isCollapsed, searchQuery = "" }: SidebarHistoryProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    view,
    setView,
    conversations,
    interviewRecords,
    hasNextPage,
    hasNextInterviewPage,
    isFetchingNextPage,
    isFetchingNextInterviewPage,
    handleScroll,
    deleteConversation,
    clearConversations,
    isDeleting,
    deleteInterview,
    clearInterviews,
    isDeletingInterview,
  } = useSidebarHistoryController(isCollapsed);

  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const activeInterviewSessionId = location.pathname.startsWith(
    ROUTES.interviewReport,
  )
    ? getReportSessionIdFromLocation(location)
    : null;

  const filteredConversations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter(
      (c) =>
        (c.title || "无标题会话").toLowerCase().includes(q) ||
        c.sessionId.toLowerCase().includes(q),
    );
  }, [conversations, searchQuery]);

  const filteredInterviewRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return interviewRecords;
    return interviewRecords.filter(
      (r) =>
        (r.interviewDirection || "面试记录").toLowerCase().includes(q) ||
        r.sessionId.toLowerCase().includes(q),
    );
  }, [interviewRecords, searchQuery]);

  const handleDeleteClick = useCallback((sessionId: string) => {
    setDeleteTarget(sessionId);
  }, []);

  const handleConfirmDelete = useCallback(() => {
    if (!deleteTarget) return;
    if (view === "sessions") {
      deleteConversation(deleteTarget);
    } else {
      deleteInterview(deleteTarget);
    }
    setDeleteTarget(null);
  }, [deleteTarget, view, deleteConversation, deleteInterview]);

  const handleClearAll = useCallback(() => {
    setShowClearConfirm(true);
  }, []);

  const handleConfirmClear = useCallback(() => {
    if (view === "sessions") {
      clearConversations();
    } else {
      clearInterviews();
    }
    setShowClearConfirm(false);
  }, [view, clearConversations, clearInterviews]);

  if (isCollapsed) {
    return null;
  }

  const hasItems = view === "sessions" ? filteredConversations.length > 0 : filteredInterviewRecords.length > 0;
  const clearLabel = view === "sessions" ? "清空全部会话" : "清空全部面试";

  return (
    <div className="mt-6 flex min-h-0 flex-1 flex-col overflow-hidden px-3">
      <div className="mb-2 flex shrink-0 items-center justify-between px-2 text-xs text-slate-400 dark:text-slate-500">
        <span>历史记录</span>
        <div className="flex items-center gap-1">
          {hasItems && (
            <button
              onClick={handleClearAll}
              className="flex items-center gap-0.5 text-slate-400 hover:text-red-500 dark:text-slate-500 dark:hover:text-red-400 transition-colors"
              title={clearLabel}
              disabled={view === "sessions" ? isDeleting : isDeletingInterview}
            >
              <Trash2 className="h-3 w-3" />
              <span className="text-[10px]">清空</span>
            </button>
          )}
          <SlidersHorizontal className="h-3.5 w-3.5" />
        </div>
      </div>

      <div className="mb-3 flex shrink-0 items-center gap-2 px-2">
        <Button
          size="sm"
          variant={view === "sessions" ? "secondary" : "ghost"}
          className="h-7 rounded-full text-xs"
          onClick={() => setView("sessions")}
        >
          历史会话
        </Button>
        <Button
          size="sm"
          variant={view === "interviews" ? "secondary" : "ghost"}
          className="h-7 rounded-full text-xs"
          onClick={() => setView("interviews")}
        >
          历史面试
        </Button>
      </div>

      <ScrollArea className="-mx-2 flex-1" onScrollCapture={handleScroll}>
        <div className="space-y-1 px-2 pb-2">
          {view === "sessions" ? (
            <SidebarSessionList
              conversations={filteredConversations}
              activePathname={location.pathname}
              hasNextPage={hasNextPage}
              isFetchingNextPage={isFetchingNextPage}
              onOpenSession={(sessionId) =>
                navigate(`${ROUTES.chat}/${sessionId}`)
              }
              onDeleteSession={handleDeleteClick}
            />
          ) : (
            <SidebarInterviewList
              records={filteredInterviewRecords}
              activePathname={location.pathname}
              activeSessionId={activeInterviewSessionId}
              hasNextPage={hasNextInterviewPage}
              isFetchingNextPage={isFetchingNextInterviewPage}
              onOpenRecord={(sessionId) =>
                navigate(
                  `${ROUTES.interviewReport}${buildReportSearch(sessionId)}`,
                  {
                    state: { sessionId },
                  },
                )
              }
              onDeleteRecord={handleDeleteClick}
            />
          )}
        </div>
      </ScrollArea>

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="确认删除"
        description="确定要删除本条记录？删除后不可恢复。"
        confirmLabel="删除"
        onConfirm={handleConfirmDelete}
        loading={view === "sessions" ? isDeleting : isDeletingInterview}
      />

      <ConfirmDialog
        open={showClearConfirm}
        onOpenChange={setShowClearConfirm}
        title={`确认${view === "sessions" ? "清空" : "清空"}`}
        description={`确定要${clearLabel}？此操作不可恢复。`}
        confirmLabel="确定清空"
        onConfirm={handleConfirmClear}
        loading={view === "sessions" ? isDeleting : isDeletingInterview}
      />
    </div>
  );
}

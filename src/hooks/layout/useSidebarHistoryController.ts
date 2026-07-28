import { useCallback, useState, type UIEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useConversations } from "@/hooks/useConversations";
import { useInterviewRecords } from "@/hooks/interview/records/useInterviewRecords";
import { aiService } from "@/services/aiService";
import { interviewService } from "@/services/interviewService";

export type SidebarHistoryView = "sessions" | "interviews";

export function useSidebarHistoryController(isCollapsed?: boolean) {
  const [view, setView] = useState<SidebarHistoryView>("sessions");
  const shouldFetchConversations = !isCollapsed && view === "sessions";
  const shouldFetchInterviewRecords = !isCollapsed && view === "interviews";

  const { conversations, fetchNextPage, hasNextPage, isFetchingNextPage, refetch: refetchConversations } =
    useConversations({
      enabled: shouldFetchConversations,
      // 侧边栏历史仅展示普通会话（后端对无 chatMode 的存量会话做了 normal 兼容）
      filter: { chatMode: "normal" },
    });
  const {
    interviewRecords,
    fetchNextPage: fetchNextInterviewPage,
    hasNextPage: hasNextInterviewPage,
    isFetchingNextPage: isFetchingNextInterviewPage,
    refetch: refetchInterviews,
  } = useInterviewRecords({
    enabled: shouldFetchInterviewRecords,
  });

  const queryClient = useQueryClient();

  const deleteConversationMutation = useMutation({
    mutationFn: (sessionId: string) => aiService.deleteConversation(sessionId),
    onSuccess: () => {
      refetchConversations();
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
  });

  const clearConversationsMutation = useMutation({
    mutationFn: () => aiService.clearAllConversations(),
    onSuccess: () => {
      refetchConversations();
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
  });

  const deleteInterviewMutation = useMutation({
    mutationFn: (sessionId: string) => interviewService.deleteInterviewRecord(sessionId),
    onSuccess: () => {
      refetchInterviews();
      queryClient.invalidateQueries({ queryKey: ["interview-records"] });
    },
  });

  const clearInterviewsMutation = useMutation({
    mutationFn: () => interviewService.clearAllInterviewRecords(),
    onSuccess: () => {
      refetchInterviews();
      queryClient.invalidateQueries({ queryKey: ["interview-records"] });
    },
  });

  const handleScroll = useCallback(
    (event: UIEvent<HTMLDivElement>) => {
      const { scrollTop, clientHeight, scrollHeight } = event.currentTarget;

      if (scrollHeight - scrollTop > clientHeight * 1.5) {
        return;
      }

      if (shouldFetchConversations && hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }

      if (
        shouldFetchInterviewRecords &&
        hasNextInterviewPage &&
        !isFetchingNextInterviewPage
      ) {
        fetchNextInterviewPage();
      }
    },
    [
      fetchNextInterviewPage,
      fetchNextPage,
      hasNextInterviewPage,
      hasNextPage,
      isFetchingNextInterviewPage,
      isFetchingNextPage,
      shouldFetchConversations,
      shouldFetchInterviewRecords,
    ],
  );

  return {
    view,
    setView,
    conversations,
    interviewRecords,
    hasNextPage,
    hasNextInterviewPage,
    isFetchingNextPage,
    isFetchingNextInterviewPage,
    handleScroll,
    deleteConversation: deleteConversationMutation.mutate,
    clearConversations: clearConversationsMutation.mutate,
    isDeleting: deleteConversationMutation.isPending || clearConversationsMutation.isPending,
    deleteInterview: deleteInterviewMutation.mutate,
    clearInterviews: clearInterviewsMutation.mutate,
    isDeletingInterview: deleteInterviewMutation.isPending || clearInterviewsMutation.isPending,
  };
}

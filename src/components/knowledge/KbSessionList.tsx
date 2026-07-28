import { useCallback, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, MessageSquare, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  getConversationUserKey,
  getConversationsQueryKey,
  useConversations,
} from "@/hooks/useConversations";
import { aiService } from "@/services/aiService";
import { useAppSelector } from "@/store/hooks";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

type KbSessionListProps = {
  kbId: number;
  activeSessionId: string | null;
  onOpenSession: (sessionId: string) => void;
  onNewSession: () => void;
};

export function KbSessionList({
  kbId,
  activeSessionId,
  onOpenSession,
  onNewSession,
}: KbSessionListProps) {
  const queryClient = useQueryClient();
  const { currentUser, authEpoch } = useAppSelector((state) => state.user);
  const [deletingSessionId, setDeletingSessionId] = useState<string | null>(
    null,
  );

  const {
    conversations,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    status,
  } = useConversations({
    enabled: Number.isFinite(kbId),
    filter: { chatMode: "rag", kbId },
  });

  const handleScroll = useCallback(
    (event: React.UIEvent<HTMLDivElement>) => {
      const target = event.currentTarget;
      if (
        hasNextPage &&
        !isFetchingNextPage &&
        target.scrollTop + target.clientHeight >= target.scrollHeight - 40
      ) {
        void fetchNextPage();
      }
    },
    [fetchNextPage, hasNextPage, isFetchingNextPage],
  );

  const handleDelete = useCallback(
    async (sessionId: string) => {
      setDeletingSessionId(sessionId);
      try {
        await aiService.deleteConversation(sessionId);
        const userKey = getConversationUserKey(currentUser);
        // 前缀失效：普通列表与所有 kb 过滤列表一并刷新
        await queryClient.invalidateQueries({
          queryKey: getConversationsQueryKey(userKey, authEpoch),
        });
        if (sessionId === activeSessionId) {
          onNewSession();
        }
      } catch (error) {
        console.error("Failed to delete conversation:", error);
        toast({
          variant: "destructive",
          title: "删除会话失败",
          description: error instanceof Error ? error.message : "请稍后重试",
        });
      } finally {
        setDeletingSessionId(null);
      }
    },
    [
      activeSessionId,
      authEpoch,
      currentUser,
      onNewSession,
      queryClient,
    ],
  );

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 border-b dark:border-white/10">
        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
          会话
        </span>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-primary hover:text-primary/80"
          onClick={onNewSession}
          title="新建会话"
        >
          <Plus className="w-4 h-4" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1" onScroll={handleScroll}>
        {status === "pending" ? (
          <div className="space-y-1 p-1">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center gap-2 rounded-lg px-2.5 py-2">
                <Skeleton className="h-3.5 w-3.5 rounded" />
                <Skeleton className="h-3 flex-1" />
              </div>
            ))}
          </div>
        ) : conversations.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-400 dark:text-slate-500">
            暂无会话，发送消息即可创建
          </div>
        ) : (
          conversations.map((conversation) => {
            const isActive = conversation.sessionId === activeSessionId;
            return (
              <div
                key={conversation.sessionId}
                className={cn(
                  "group flex items-center gap-2 rounded-lg px-2.5 py-2 cursor-pointer transition-colors",
                  isActive
                    ? "bg-primary/10 dark:bg-primary/20"
                    : "hover:bg-slate-100 dark:hover:bg-white/5",
                )}
                onClick={() => onOpenSession(conversation.sessionId)}
              >
                <MessageSquare
                  className={cn(
                    "w-3.5 h-3.5 shrink-0",
                    isActive
                      ? "text-primary"
                      : "text-slate-400",
                  )}
                />
                <span
                  className={cn(
                    "flex-1 min-w-0 truncate text-xs",
                    isActive
                      ? "text-primary font-medium"
                      : "text-slate-600 dark:text-slate-400",
                  )}
                  title={conversation.title || "无标题会话"}
                >
                  {conversation.title || "无标题会话"}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 shrink-0 opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-500 dark:text-slate-600 dark:hover:text-red-400"
                  onClick={(e) => {
                    e.stopPropagation();
                    void handleDelete(conversation.sessionId);
                  }}
                  disabled={deletingSessionId === conversation.sessionId}
                >
                  {deletingSessionId === conversation.sessionId ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Trash2 className="w-3 h-3" />
                  )}
                </Button>
              </div>
            );
          })
        )}
        {isFetchingNextPage && (
          <div className="flex items-center justify-center py-2 text-slate-400">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          </div>
        )}
      </div>
    </div>
  );
}

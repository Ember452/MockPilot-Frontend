import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import type { AiConversation } from "@/types/ai";

type SidebarSessionListProps = {
  conversations: AiConversation[];
  activePathname: string;
  hasNextPage: boolean | undefined;
  isFetchingNextPage: boolean;
  onOpenSession: (sessionId: string) => void;
  onDeleteSession: (sessionId: string) => void;
};

export default function SidebarSessionList({
  conversations,
  activePathname,
  hasNextPage,
  isFetchingNextPage,
  onOpenSession,
  onDeleteSession,
}: SidebarSessionListProps) {
  return (
    <>
      {conversations.map((conversation) => (
        <div key={conversation.sessionId} className="group relative">
          <Button
            variant={
              activePathname.includes(conversation.sessionId)
                ? "secondary"
                : "ghost"
            }
            className="w-full justify-start text-left h-auto py-2 pr-8 px-3 font-normal rounded-xl mb-1 hover:bg-slate-100 dark:hover:bg-white/10"
            onClick={() => onOpenSession(conversation.sessionId)}
          >
            <div className="flex flex-col gap-0.5 overflow-hidden w-full">
              <span className="truncate text-sm text-slate-700 dark:text-slate-300 font-medium">
                {conversation.title || "无标题会话"}
              </span>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 truncate">
                {conversation.createTime
                  ? new Date(conversation.createTime).toLocaleDateString()
                  : "Unknown date"}{" "}
                · {conversation.aiName || "Unknown model"}
              </span>
            </div>
          </Button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDeleteSession(conversation.sessionId);
            }}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-red-100 dark:hover:bg-red-900/30 text-slate-400 hover:text-red-500 dark:text-slate-500 dark:hover:text-red-400 transition-all"
            title="删除此会话"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}

      {isFetchingNextPage ? (
        <div className="text-center py-2 text-xs text-slate-400 dark:text-slate-500">加载中...</div>
      ) : null}

      {!hasNextPage && conversations.length > 0 ? (
        <div className="text-center py-2 text-xs text-slate-300 dark:text-slate-600">
          没有更多了
        </div>
      ) : null}

      {!isFetchingNextPage && conversations.length === 0 ? (
        <div className="text-center py-4 text-xs text-slate-400 dark:text-slate-500">
          暂无会话记录
        </div>
      ) : null}
    </>
  );
}

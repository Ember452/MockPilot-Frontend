import { useNavigate } from "react-router-dom";
import { ArrowLeft, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import ChatHistoryLoadingOverlay from "@/components/chat/ChatHistoryLoadingOverlay";
import ChatPageHeader from "@/components/chat/ChatPageHeader";
import ChatRoom from "@/components/chat/ChatRoom";
import SmartComposer from "@/components/chat/SmartComposer";
import { ModelSelector } from "@/components/home/ModelSelector";
import { KnowledgeDocPanel } from "@/components/knowledge/KnowledgeDocPanel";
import { KbSessionList } from "@/components/knowledge/KbSessionList";
import { useKnowledgeBases } from "@/hooks/knowledge/useKnowledgeBases";
import { useKnowledgeWorkspaceController } from "@/hooks/knowledge/useKnowledgeWorkspaceController";
import { ROUTES } from "@/lib/constants";

export default function KnowledgeWorkspacePage() {
  const navigate = useNavigate();
  const { kbId, routeSessionId, history, composer, modelSelection, session } =
    useKnowledgeWorkspaceController();
  const { knowledgeBases } = useKnowledgeBases();
  const currentKb = knowledgeBases.find((kb) => kb.id === kbId);

  return (
    <div className="flex h-full">
      {/* 左栏：知识库信息 + 文档管理 */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r dark:border-white/10">
        <div className="flex items-center gap-2 px-3 py-3 border-b dark:border-white/10">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 shrink-0 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
            onClick={() => navigate(ROUTES.knowledge)}
            title="返回知识库列表"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <BookOpen className="w-4 h-4 shrink-0 text-primary" />
          <span
            className="truncate text-sm font-medium text-slate-700 dark:text-slate-200"
            title={currentKb?.name}
          >
            {currentKb?.name || "知识库"}
          </span>
        </div>
        <div className="flex-1 min-h-0">
          <KnowledgeDocPanel kbId={kbId} />
        </div>
      </aside>

      {/* 中栏：该库会话列表 */}
      <aside className="hidden md:flex w-56 shrink-0 flex-col border-r dark:border-white/10">
        <KbSessionList
          kbId={kbId}
          activeSessionId={routeSessionId}
          onOpenSession={session.handleOpenSession}
          onNewSession={session.handleNewSession}
        />
      </aside>

      {/* 主区：对话窗口 */}
      <div className="flex-1 min-w-0">
        <ChatRoom
          header={
            <ChatPageHeader
              selectedModelName={modelSelection.selectedModel?.aiName}
            >
              <div className="flex items-center gap-2 ml-auto">
                {modelSelection.models.length > 0 &&
                  modelSelection.selectedModel && (
                    <ModelSelector
                      models={modelSelection.models}
                      selectedModel={modelSelection.selectedModel}
                      onSelect={modelSelection.setSelectedModel}
                    />
                  )}
              </div>
            </ChatPageHeader>
          }
          messages={history.messages}
          inputValue={composer.input}
          onInputChange={composer.setInput}
          onSend={composer.handleSend}
          contentOverlay={
            history.isLoading ? <ChatHistoryLoadingOverlay /> : null
          }
          customComposer={
            <SmartComposer
              value={composer.input}
              onChange={composer.setInput}
              onSend={composer.handleSend}
              disabled={composer.isBlocked}
            />
          }
        />
      </div>
    </div>
  );
}

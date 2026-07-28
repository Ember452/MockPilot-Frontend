import { useNavigate } from "react-router-dom";
import { BookOpen } from "lucide-react";
import ChatHistoryLoadingOverlay from "@/components/chat/ChatHistoryLoadingOverlay";
import ChatPageHeader from "@/components/chat/ChatPageHeader";
import ChatRoom from "@/components/chat/ChatRoom";
import SmartComposer from "@/components/chat/SmartComposer";
import { ModelSelector } from "@/components/home/ModelSelector";
import { Button } from "@/components/ui/button";
import { useChatPageController } from "@/hooks/chat/useChatPageController";
import { ROUTES } from "@/lib/constants";

export default function ChatPage() {
  const navigate = useNavigate();
  const { history, composer, modelSelection } = useChatPageController();

  return (
    <ChatRoom
      header={
        <ChatPageHeader
          selectedModelName={modelSelection.selectedModel?.aiName}
        >
          <div className="flex items-center gap-2 ml-auto">
            <Button
              variant="ghost"
              size="sm"
              className="gap-1.5 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
              onClick={() => navigate(ROUTES.knowledge)}
              title="前往知识库"
            >
              <BookOpen className="w-4 h-4" />
              知识库
            </Button>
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
  );
}

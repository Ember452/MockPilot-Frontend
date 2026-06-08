import ChatHistoryLoadingOverlay from "@/components/chat/ChatHistoryLoadingOverlay";
import ChatPageHeader from "@/components/chat/ChatPageHeader";
import ChatRoom from "@/components/chat/ChatRoom";
import SmartComposer from "@/components/chat/SmartComposer";
import { ChatModeSelector } from "@/components/chat/ChatModeSelector";
import { KnowledgeBasePanel } from "@/components/chat/KnowledgeBasePanel";
import { ModelSelector } from "@/components/home/ModelSelector";
import { useChatPageController } from "@/hooks/chat/useChatPageController";

export default function ChatPage() {
  const { history, composer, modelSelection, chatMode } =
    useChatPageController();

  return (
    <ChatRoom
      header={
        <ChatPageHeader
          selectedModelName={modelSelection.selectedModel?.aiName}
        >
          <div className="flex items-center gap-2 ml-auto">
            <ChatModeSelector
              mode={chatMode.mode}
              onChange={chatMode.setMode}
            />
            {chatMode.mode === "rag" && (
              <KnowledgeBasePanel
                selectedKbId={chatMode.selectedKbId}
                onSelect={chatMode.setSelectedKbId}
              />
            )}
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

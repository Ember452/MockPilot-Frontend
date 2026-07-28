import { cn } from "@/lib/utils";
import { CHAT_ROLES, type ChatRole } from "@/lib/constants";
import {
  CHAT_MESSAGE_STATUS,
  CHAT_MESSAGE_VARIANT,
  type ChatMessageTts,
  type ChatMessageStatus,
  type ChatMessageVariant,
} from "@/lib/chat";
import ChatReasoningPanel from "@/components/chat/ChatReasoningPanel";
import ChatMessageContent from "@/components/chat/ChatMessageContent";
import ChatProgressBubble from "@/components/chat/ChatProgressBubble";
import { Button } from "@/components/ui/button";
import { Loader2, Pause, Play, Quote, X } from "lucide-react";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

type ChatBubbleProps = {
  role: ChatRole;
  content: string;
  reasoning?: string;
  assistantAvatarSrc?: string;
  status?: ChatMessageStatus;
  variant?: ChatMessageVariant;
  tts?: ChatMessageTts;
  isTtsPlaying?: boolean;
  isTtsLoading?: boolean;
  onTtsToggle?: () => void;
  progressSteps?: string[];
  activeProgressStep?: number;
  citations?: Array<{ fileName: string; snippet: string; score?: number }>;
};

export default function ChatBubble({
  role,
  content,
  reasoning,
  status,
  variant,
  tts,
  isTtsPlaying = false,
  isTtsLoading = false,
  onTtsToggle,
  progressSteps,
  activeProgressStep = 0,
  citations,
}: ChatBubbleProps) {
  const isUser = role === CHAT_ROLES.user;
  const isStreaming = status === CHAT_MESSAGE_STATUS.streaming;
  const messageVariant = variant || CHAT_MESSAGE_VARIANT.default;
  const isFeedback =
    !isUser && messageVariant === CHAT_MESSAGE_VARIANT.feedback;
  const isFollowUp =
    !isUser && messageVariant === CHAT_MESSAGE_VARIANT.followUp;
  const isSystem = !isUser && messageVariant === CHAT_MESSAGE_VARIANT.system;
  const isProgress =
    !isUser && messageVariant === CHAT_MESSAGE_VARIANT.progress;
  const hasReasoning = !isUser && Boolean(reasoning);
  const shouldRenderMessage = isProgress || Boolean(content) || !reasoning;
  const shouldRenderTtsControl =
    !isUser && Boolean(tts?.text) && !isFeedback && !isSystem && !isProgress;
  const [showCitationPopup, setShowCitationPopup] = useState(false);
  const hasCitations = !isUser && citations && citations.length > 0;

  return (
    <div
      className={cn(
        "group flex w-full gap-4",
        isUser ? "justify-end" : "justify-start",
      )}
    >
      <div className="flex flex-col max-w-[80%] gap-2">
        {hasReasoning && reasoning ? (
          <ChatReasoningPanel
            reasoning={reasoning}
            isStreaming={isStreaming}
            hasContent={Boolean(content)}
          />
        ) : null}

        {shouldRenderMessage ? (
          isProgress ? (
            <ChatProgressBubble
              label={content}
              steps={progressSteps ?? []}
              activeStep={activeProgressStep}
            />
          ) : (
            <div className="relative">
              {shouldRenderTtsControl && onTtsToggle ? (
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label={
                    isTtsPlaying || isTtsLoading
                      ? "暂停题目播报"
                      : "播放题目播报"
                  }
                  className={cn(
                    "absolute left-full top-3 ml-3 h-9 w-9 rounded-full border-slate-200 dark:border-white/10 bg-white dark:bg-secondary text-slate-600 dark:text-slate-400 shadow-sm transition-all",
                    "pointer-events-none translate-x-1 opacity-0 group-hover:pointer-events-auto group-hover:translate-x-0 group-hover:opacity-100",
                    (isTtsPlaying || isTtsLoading) &&
                      "pointer-events-auto translate-x-0 opacity-100",
                  )}
                  onClick={onTtsToggle}
                >
                  {isTtsLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : isTtsPlaying ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="h-4 w-4" />
                  )}
                </Button>
              ) : null}

              <div
                className={cn(
                  "px-4 py-3 rounded-2xl",
                  isUser
                    ? "bg-primary text-primary-foreground border-0 shadow-sm"
                    : "bg-muted text-foreground border dark:border-white/10",
                  isFeedback && "border-emerald-300 bg-emerald-50 dark:bg-emerald-900/20 dark:border-emerald-500/30 shadow-sm",
                  isFollowUp && "border-amber-200 bg-amber-50/80 dark:bg-amber-900/20 dark:border-amber-500/30 shadow-sm",
                  isSystem && "border-sky-200 bg-sky-50/80 dark:bg-sky-900/20 dark:border-sky-500/30 text-slate-700 dark:text-slate-300",
                )}
              >
                {isFeedback ? (
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-emerald-800 dark:text-emerald-400">
                    Score Feedback
                  </p>
                ) : null}
                {isFollowUp ? (
                  <p className="mb-2 text-[11px] font-semibold tracking-wide text-amber-700 dark:text-amber-400">
                    追问问题
                  </p>
                ) : null}
                <ChatMessageContent
                  content={content}
                  isStreaming={isStreaming}
                  showStreamingCursor={Boolean(content) || !reasoning}
                />
              </div>
            </div>
          )
        ) : null}

        {hasCitations && (
          <div className="relative ml-4">
            <button
              onClick={() => setShowCitationPopup(!showCitationPopup)}
              className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors"
            >
              <Quote className="w-3 h-3" />
              参考 {citations.length} 个来源
            </button>
            <AnimatePresence>
              {showCitationPopup && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.16, ease: "easeOut" }}
                  className="absolute top-full mt-2 z-50 w-[min(24rem,80vw)] max-h-64 overflow-y-auto rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-card shadow-xl"
                >
                <div className="flex items-center justify-between p-3 border-b">
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    参考来源
                  </span>
                  <button
                    onClick={() => setShowCitationPopup(false)}
                    className="text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-3 space-y-2">
                  {citations.map((citation, idx) => (
                    <div
                      key={idx}
                      className="rounded-md bg-slate-50 dark:bg-white/5 p-2 border border-slate-100 dark:border-white/10"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <div className="text-xs font-medium text-primary truncate">
                          [{idx + 1}] {citation.fileName}
                        </div>
                        {typeof citation.score === "number" && (
                          <span className="shrink-0 text-[10px] text-slate-400 dark:text-slate-500">
                            相关度 {Math.round(citation.score * 100)}%
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3">
                        {citation.snippet}
                      </div>
                    </div>
                  ))}
                </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}

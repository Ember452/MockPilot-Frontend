import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ROUTES } from "@/lib/constants";
import { useChatSendFlow } from "@/hooks/chat/useChatSendFlow";
import { useChatHistoryLoader } from "@/hooks/chat/useChatHistoryLoader";
import { useModelList } from "@/hooks/useModelList";
import { useAppDispatch } from "@/store/hooks";
import { resetChatRuntime } from "@/store/slices/chatSlice";

export const buildKnowledgeWorkspacePath = (kbId: number | string) =>
  `${ROUTES.knowledge}/${kbId}`;

export const buildKnowledgeSessionPath = (
  kbId: number | string,
  sessionId: string,
) => `${ROUTES.knowledge}/${kbId}/${encodeURIComponent(sessionId)}`;

/**
 * 知识库工作区聊天控制器：复用通用发送流/历史加载，
 * 会话路由固定落在 /knowledge/:kbId/:sessionId 且发送始终携带 kbId。
 */
export function useKnowledgeWorkspaceController() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const params = useParams<{ kbId?: string; sessionId?: string }>();

  const kbId = Number(params.kbId);
  const routeSessionId = params.sessionId?.trim() || null;

  const navigateToSession = useCallback(
    (sessionId: string, options?: { replace?: boolean }) => {
      navigate(buildKnowledgeSessionPath(kbId, sessionId), {
        replace: options?.replace,
      });
    },
    [kbId, navigate],
  );

  const navigateToWorkspaceRoot = useCallback(
    (options?: { replace?: boolean }) => {
      navigate(buildKnowledgeWorkspacePath(kbId), {
        replace: options?.replace,
      });
    },
    [kbId, navigate],
  );

  const { messages, isStreaming, sendMessage, cancelActiveStream } =
    useChatSendFlow({
      routeSessionId,
      navigateToSession,
    });
  const { selectedModel, setSelectedModel, models } = useModelList(
    null,
    "kb_chat",
  );
  const { isHistoryLoading } = useChatHistoryLoader({
    routeSessionId,
    hasPendingInitialQuery: false,
    cancelActiveStream,
    navigateToChatRoot: navigateToWorkspaceRoot,
  });
  const [input, setInput] = useState("");

  // 进入工作区或切库且未选中会话时清空运行时，防止串会话
  useEffect(() => {
    if (!routeSessionId) {
      dispatch(resetChatRuntime());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, kbId]);

  const isComposerBlocked = isStreaming || isHistoryLoading;

  const handleSend = useCallback(() => {
    const nextInput = input.trim();
    if (!nextInput || isComposerBlocked || !Number.isFinite(kbId)) {
      return;
    }

    setInput("");
    void sendMessage(nextInput, selectedModel?.id, { kbId });
  }, [input, isComposerBlocked, kbId, selectedModel, sendMessage]);

  const handleNewSession = useCallback(() => {
    cancelActiveStream();
    dispatch(resetChatRuntime());
    navigateToWorkspaceRoot();
  }, [cancelActiveStream, dispatch, navigateToWorkspaceRoot]);

  const handleOpenSession = useCallback(
    (sessionId: string) => {
      if (sessionId === routeSessionId) {
        return;
      }
      navigateToSession(sessionId);
    },
    [navigateToSession, routeSessionId],
  );

  return {
    kbId,
    routeSessionId,
    history: {
      messages,
      isLoading: isHistoryLoading,
    },
    composer: {
      input,
      setInput,
      isBlocked: isComposerBlocked,
      handleSend,
    },
    modelSelection: {
      models,
      selectedModel,
      setSelectedModel,
    },
    session: {
      handleNewSession,
      handleOpenSession,
    },
  };
}

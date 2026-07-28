import service, { assertRequestAuthorized, buildApiUrl } from "@/lib/request";
import type { KnowledgeBase, KnowledgeDocument, RebuildStatus } from "@/types/knowledge";
import { fetchEventSource } from "@microsoft/fetch-event-source";
import type { StreamCallbacks } from "@/types/ai";

export interface KnowledgeChatStreamParams {
  sessionId: string;
  inputMessage: string;
  kbId: number;
  aiId?: number;
  userName: string;
  messageSeq?: number;
}

export interface CreateKnowledgeBaseParams {
  name: string;
  description?: string;
}

export const knowledgeService = {
  listKnowledgeBases: () => {
    return service.get<KnowledgeBase[]>("/xunzhi/v1/knowledge-bases");
  },

  createKnowledgeBase: (params: CreateKnowledgeBaseParams) => {
    return service.post<KnowledgeBase>(
      "/xunzhi/v1/knowledge-bases",
      params,
    );
  },

  deleteKnowledgeBase: (kbId: number) => {
    return service.delete<void>(`/xunzhi/v1/knowledge-bases/${kbId}`);
  },

  getKnowledgeBase: (kbId: number) => {
    return service.get<KnowledgeBase>(`/xunzhi/v1/knowledge-bases/${kbId}`);
  },

  uploadDocument: (kbId: number, file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return service.post<void>(
      `/xunzhi/v1/knowledge-bases/${kbId}/documents`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    );
  },

  listDocuments: (kbId: number) => {
    return service.get<KnowledgeDocument[]>(
      `/xunzhi/v1/knowledge-bases/${kbId}/documents`,
    );
  },

  deleteDocument: (kbId: number, docId: string) => {
    return service.delete<void>(
      `/xunzhi/v1/knowledge-bases/${kbId}/documents/${docId}`,
    );
  },

  rebuildIndex: (kbId: number, force = false) => {
    return service.post<void>(
      `/xunzhi/v1/knowledge-bases/${kbId}/rebuild`,
      null,
      { params: { force } },
    );
  },

  getRebuildStatus: (kbId: number) => {
    return service.get<RebuildStatus>(
      `/xunzhi/v1/knowledge-bases/${kbId}/rebuild-status`,
    );
  },

  streamChat: async (
    params: KnowledgeChatStreamParams,
    signal: AbortSignal,
    callbacks: StreamCallbacks,
  ) => {
    const url = buildApiUrl(
      `/xunzhi/v1/knowledge-chat/sessions/${encodeURIComponent(params.sessionId)}/chat`,
      { username: params.userName },
    );
    const token = assertRequestAuthorized(url);

    let isComplete = false;

    await fetchEventSource(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        sessionId: params.sessionId,
        inputMessage: params.inputMessage,
        kbId: params.kbId,
        aiId: params.aiId,
        userName: params.userName,
        messageSeq: params.messageSeq,
      }),
      signal,
      openWhenHidden: true,

      async onopen(response) {
        if (!response.ok) {
          throw new Error(`Failed to send chat: ${response.statusText}`);
        }
      },

      onmessage(msg) {
        if (msg.data === "[DONE]" || msg.data.trim().toUpperCase() === "[DONE]") {
          isComplete = true;
          callbacks.onDone?.();
          return;
        }
        try {
          const parsed = JSON.parse(msg.data);
          if (parsed.type === "references") {
            callbacks.onReferences?.(parsed.data ?? []);
          } else if (parsed.type === "reasoning_content") {
            callbacks.onReasoning?.(parsed.content);
          } else if (parsed.type === "content") {
            callbacks.onMessage(parsed.content);
          }
        } catch {
          callbacks.onMessage(msg.data);
        }
      },

      onclose() {
        if (!isComplete) {
          callbacks.onDone?.();
        }
      },

      onerror(err) {
        callbacks.onError?.(err);
        throw err;
      },
    });
  },
};

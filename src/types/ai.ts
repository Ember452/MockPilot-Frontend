import type { ChatMode, RetrievedReference } from "@/types/knowledge";

export interface PageResult<T> {
  records: T[];
  total: number;
  size: number;
  current: number;
  pages: number;
}

// Backend table mapping: ai_properties (includes sensitive fields)
export interface AiPropertyEntity {
  id: number;
  aiName: string;
  aiType: string;
  apiKey?: string | null;
  apiSecret?: string | null;
  apiUrl?: string | null;
  modelName?: string | null;
  maxTokens?: number | null;
  temperature?: number | string | null;
  systemPrompt?: string | null;
  isEnabled?: 0 | 1 | null;
  enableThinking?: 0 | 1 | null;
  thinkingBudgetTokens?: number | null;
  createTime?: string | null;
  updateTime?: string | null;
  delFlag?: 0 | 1 | null;
  projectId?: string | null;
  organizationId?: string | null;
  /** 归属用户名，null=系统公共模型 */
  ownerUsername?: string | null;
}

// Frontend-safe DTO (apiKey/apiSecret removed)
export type AiProperty = Omit<AiPropertyEntity, "apiKey" | "apiSecret">;
export type AiPropertiesPageResult = PageResult<AiProperty>;

// Backend collection mapping: ai_conversation
export interface AiConversationEntity {
  _id?: string;
  sessionId: string;
  username: string;
  aiId: number;
  title?: string;
  status: number; // 1=in progress, 2=finished
  messageCount?: number;
  lastMessageTime?: string;
  chatMode?: ChatMode | null;
  kbId?: number | null;
  createTime?: string;
  updateTime?: string;
  delFlag?: number;
  _class?: string;
}

export type AiConversation = AiConversationEntity & {
  aiName?: string;
};

export type AiConversationsPageResult = PageResult<AiConversation>;

// Backend collection mapping: ai_message
export interface AiMessageEntity {
  _id?: string;
  id?: string;
  sessionId: string;
  messageType: number; // 1=user, 2=assistant
  messageContent: string;
  messageSeq: number;
  reasoningContent?: string;
  responseTime?: number;
  tokenCount?: number;
  errorMessage?: string;
  references?: RetrievedReference[];
  createTime?: string;
  updateTime?: string;
  delFlag?: number;
  _class?: string;
}

export type AiMessageHistory = AiMessageEntity & { id: string };

export type AiMessageHistoryListResult = AiMessageHistory[];
export type AiMessageHistoryPageResult = PageResult<AiMessageHistory>;

// Backend table mapping: ai_message_media
export interface AiMessageMediaEntity {
  id: number;
  sessionId: string;
  messageSeq: number;
  mediaType: "image" | "file" | "audio" | string;
  mediaUrl: string;
  fileName?: string | null;
  fileSize?: number | null;
  contentType?: string | null;
  createTime?: string | null;
}

export type AiMessageMediaDTO = AiMessageMediaEntity;

// Backend table mapping: agent_tag
export interface AgentTagEntity {
  id: number;
  tagName: string;
  agentId: number;
  description?: string | null;
  createTime?: string | null;
  updateTime?: string | null;
  delFlag?: 0 | 1 | null;
}

export type AgentTagDTO = AgentTagEntity;

export interface CreateConversationResult {
  sessionId: string;
  conversationTitle: string;
}

export type CreateConversationResponse = CreateConversationResult;

export interface CreateConversationParams {
  userName: string;
  firstMessage?: string;
  aiId?: number;
  kbId?: number;
}

export interface GetAiPropertiesParams {
  isEnabled?: number;
}

// 功能级默认模型绑定（user_model_preference）
export type ModelFeatureCode = "chat" | "kb_chat" | "review";

export interface UserModelPreference {
  featureCode: ModelFeatureCode;
  aiId: number;
  /** 绑定模型名称，模型已删除/不可用时为 null */
  aiName?: string | null;
}

export interface SaveModelPreferenceParams {
  featureCode: ModelFeatureCode;
  /** 传 null 表示清除绑定，恢复平台默认 */
  aiId?: number | null;
}

// 创建/编辑/测试连接 用户自有模型（BYOK）参数
export interface AiPropertySaveParams {
  id?: number;
  aiName: string;
  aiType: string;
  /** 编辑时留空表示不修改 */
  apiKey?: string;
  apiUrl?: string;
  modelName?: string;
  maxTokens?: number;
  isEnabled?: number;
}

export interface GetConversationsParams {
  current?: number;
  size?: number;
  aiId?: number;
  status?: number;
  title?: string;
  username?: string;
  chatMode?: ChatMode;
  kbId?: number;
}

export interface GetHistoryMessagesPageParams {
  sessionId?: string;
  current: number;
  size: number;
  username?: string;
}

export interface AiMessageMediaReqDTO {
  mediaType: string;
  mediaUrl: string;
  fileName?: string;
  fileSize?: number;
  contentType?: string;
}

export interface ChatStreamParams {
  sessionId: string;
  inputMessage: string;
  userName: string;
  aiId?: number;
  messageSeq?: number;
  imageUrls?: string[];
  mediaList?: AiMessageMediaReqDTO[];
}

export interface StreamCallbacks {
  onMessage: (content: string) => void;
  onReasoning?: (content: string) => void;
  onReferences?: (references: RetrievedReference[]) => void;
  onDone?: () => void;
  onError?: (error: Error) => void;
}

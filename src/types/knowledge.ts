export interface KnowledgeBase {
  id: number;
  name: string;
  description: string;
  documentCount: number;
  chunkCount: number;
  createTime: string;
}

export interface KnowledgeDocument {
  id: string;
  docId: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  status: number;
  chunkCount: number;
  createTime: string;
}

export type ChatMode = "normal" | "rag";

export interface ChatModeOption {
  value: ChatMode;
  label: string;
  description: string;
}

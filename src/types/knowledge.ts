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

// SSE references 事件 / 历史消息 references 字段的单条引用来源
export interface RetrievedReference {
  fileName?: string;
  docId?: string;
  chunkIndex?: number;
  score?: number;
  snippet?: string;
}

// 文档 ETL 状态（1=处理中 2=已完成 3=失败，其他值视为异常）
export const DOC_STATUS = {
  processing: 1,
  completed: 2,
  failed: 3,
} as const;

export const getDocStatusLabel = (status: number) => {
  if (status === DOC_STATUS.processing) return "处理中";
  if (status === DOC_STATUS.completed) return "已完成";
  if (status === DOC_STATUS.failed) return "失败";
  return "异常";
};

// GET /{kbId}/rebuild-status 响应
export interface RebuildProgress {
  total: number;
  done: number;
  skipped: number;
}

export interface RebuildStatus {
  rebuilding: boolean;
  progress: RebuildProgress | null;
}

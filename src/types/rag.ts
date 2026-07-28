/** RAG 观测看板数据模型（对应后端 /rag/metrics 接口） */

export interface RagStageStat {
  avgMs: number;
  p95Ms: number;
}

export interface RagDailyPoint {
  date: string;
  calls: number;
  tokens: number;
}

export interface RagMetricsSummary {
  totalCalls: number;
  /** key=节点名：queryRewrite/ragRetrieval/retrievalGrader/webSearch/contextCompression */
  stages: Record<string, RagStageStat>;
  rewriteRate: number;
  rerankFallbackRate: number;
  webSearchRate: number;
  tokenTotal: number;
  tokenEstimatedRate: number;
  daily: RagDailyPoint[];
}

export interface RagTraceRecord {
  id: string;
  sessionId: string;
  kbId: number | null;
  stageTimings: Record<string, number> | null;
  rewriteApplied: boolean;
  rerankProvider: string | null;
  graderDecision: string | null;
  webSearchTriggered: boolean;
  referenceCount: number;
  tokenTotal: number;
  tokenEstimated: boolean;
  createTime: string;
}

export interface RagTracePage {
  total: number;
  page: number;
  size: number;
  records: RagTraceRecord[];
}

/** 节点名 → 中文标签（展示顺序即链路顺序） */
export const RAG_STAGE_LABELS: Record<string, string> = {
  queryRewrite: "查询改写",
  ragRetrieval: "混合检索",
  retrievalGrader: "检索评估",
  webSearch: "联网搜索",
  contextCompression: "上下文压缩",
};

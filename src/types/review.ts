/** 复习闭环数据模型（对应后端 /interview/review 接口） */

export interface ReviewKbRef {
  fileName: string;
  docId: string;
  snippet: string;
}

export interface ReviewItem {
  id: number;
  sessionId: string;
  knowledgePoint: string;
  /** 1=轻微 2=一般 3=严重 */
  severity: number;
  suggestion: string;
  kbRefs?: ReviewKbRef[] | null;
  /** 0=待复习 1=已掌握 */
  status: number;
  createTime?: string;
  updateTime?: string;
}

/** MyBatis-Plus IPage 序列化结构 */
export interface ReviewItemPage {
  records: ReviewItem[];
  total: number;
  current: number;
  size: number;
  pages?: number;
}

export interface ReviewGenerateResp {
  generated: boolean;
  itemCount: number;
  /** 幂等返回时为存量条目补充检索的条数 */
  refsBackfilled?: number;
}

export interface ReviewScorePoint {
  sessionId: string;
  interviewScore: number | null;
  resumeScore: number | null;
  startTime: string | null;
}

export interface ReviewWeakPointAgg {
  knowledgePoint: string;
  occurrences: number;
  mastered: number;
  masteryRate: number;
  stubborn: boolean;
}

export interface ReviewGrowth {
  scoreTrend: ReviewScorePoint[];
  weakPoints: ReviewWeakPointAgg[];
}

export const REVIEW_SEVERITY_LABELS: Record<number, string> = {
  1: "轻微",
  2: "一般",
  3: "严重",
};

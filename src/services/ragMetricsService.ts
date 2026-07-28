import service from "@/lib/request";
import type { RagMetricsSummary, RagTracePage } from "@/types/rag";

export const ragMetricsService = {
  getSummary: (days: number) => {
    return service.get<RagMetricsSummary>("/xunzhi/v1/rag/metrics/summary", {
      params: { days },
    });
  },

  getTraces: (params: { kbId?: number; page?: number; size?: number }) => {
    return service.get<RagTracePage>("/xunzhi/v1/rag/metrics/traces", {
      params,
    });
  },
};

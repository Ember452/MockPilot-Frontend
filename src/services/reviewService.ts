import service from "@/lib/request";
import type {
  ReviewGenerateResp,
  ReviewGrowth,
  ReviewItemPage,
} from "@/types/review";

export const reviewService = {
  /** 从面试报告生成复习清单（幂等） */
  generate: (sessionId: string, kbId?: number) => {
    return service.post<ReviewGenerateResp>(
      `/xunzhi/v1/interview/review/generate/${encodeURIComponent(sessionId)}`,
      undefined,
      kbId ? { params: { kbId } } : undefined,
    );
  },

  getItems: (params: { status?: number; pageNum?: number; pageSize?: number }) => {
    return service.get<ReviewItemPage>("/xunzhi/v1/interview/review/items", {
      params,
    });
  },

  updateStatus: (itemId: number, status: 0 | 1) => {
    return service.patch<void>(
      `/xunzhi/v1/interview/review/items/${itemId}/status`,
      { status },
    );
  },

  getGrowth: () => {
    return service.get<ReviewGrowth>("/xunzhi/v1/interview/review/growth");
  },
};

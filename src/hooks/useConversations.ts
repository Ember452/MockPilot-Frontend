import { useInfiniteQuery } from "@tanstack/react-query";
import { aiService } from "@/services/aiService";
import { useAppSelector } from "@/store/hooks";
import type { UserRespDTO } from "@/types/auth";
import type { ChatMode } from "@/types/knowledge";

type ConversationUserIdentity =
  | Pick<UserRespDTO, "id" | "username">
  | null
  | undefined;

export type ConversationListFilter = {
  chatMode?: ChatMode;
  kbId?: number;
};

type UseConversationsOptions = {
  enabled?: boolean;
  filter?: ConversationListFilter;
};

export const getConversationUserKey = (user: ConversationUserIdentity) => {
  if (!user) return "anonymous";
  if (typeof user.id === "number" && Number.isFinite(user.id) && user.id > 0) {
    return `id:${user.id}`;
  }
  if (user.username) return `username:${user.username}`;
  return "anonymous";
};

// 基础 key 保持不变：带 filter 的 key 以其为前缀，建会后的前缀失效能级联到所有过滤列表
export const getConversationsQueryKey = (
  userKey: string,
  authEpoch: number,
  filter?: ConversationListFilter,
) =>
  filter && (filter.chatMode || filter.kbId != null)
    ? (["conversations", userKey, authEpoch, filter] as const)
    : (["conversations", userKey, authEpoch] as const);

export function useConversations(options: UseConversationsOptions = {}) {
  const { isAuthenticated, currentUser, authEpoch } = useAppSelector(
    (state) => state.user,
  );
  const userKey = getConversationUserKey(currentUser);
  const enabled = (options.enabled ?? true) && isAuthenticated;
  const filter = options.filter;

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    status,
    refetch,
  } = useInfiniteQuery({
    queryKey: getConversationsQueryKey(userKey, authEpoch, filter),
    queryFn: async ({ pageParam = 1 }) => {
      return aiService.getConversations({
        current: pageParam,
        size: 20,
        chatMode: filter?.chatMode,
        kbId: filter?.kbId,
      });
    },
    getNextPageParam: (lastPage) => {
      if (!lastPage || !lastPage.records) return undefined;
      if (lastPage.records.length < 20) return undefined;
      return lastPage.current + 1;
    },
    initialPageParam: 1,
    enabled,
  });

  return {
    conversations: data?.pages.flatMap((page) => page.records) || [],
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    status,
    refetch,
  };
}

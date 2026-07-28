import { useQuery } from "@tanstack/react-query";
import { aiService } from "@/services/aiService";
import { useAppSelector } from "@/store/hooks";
import type { ModelFeatureCode, UserModelPreference } from "@/types/ai";
import type { UserRespDTO } from "@/types/auth";

type PreferenceUserIdentity =
  | Pick<UserRespDTO, "id" | "username">
  | null
  | undefined;

type UseModelPreferencesQueryOptions = {
  enabled?: boolean;
};

// 失效缓存时使用的前缀（如模型设置页保存绑定后）
export const MODEL_PREFERENCES_QUERY_PREFIX = ["model-preferences"] as const;

const getPreferencesUserKey = (user: PreferenceUserIdentity) => {
  if (!user) return "anonymous";
  if (typeof user.id === "number" && Number.isFinite(user.id) && user.id > 0) {
    return `id:${user.id}`;
  }
  if (user.username) return `username:${user.username}`;
  return "anonymous";
};

export const getModelPreferencesQueryKey = (
  userKey: string,
  authEpoch: number,
) => ["model-preferences", userKey, authEpoch] as const;

/**
 * 用户功能级默认模型绑定查询；未登录不请求，失败不影响调用方默认行为。
 */
export function useModelPreferencesQuery(
  options: UseModelPreferencesQueryOptions = {},
) {
  const { isAuthenticated, currentUser, authEpoch } = useAppSelector(
    (state) => state.user,
  );

  const userKey = getPreferencesUserKey(currentUser);
  const enabled = (options.enabled ?? true) && isAuthenticated;

  const query = useQuery({
    queryKey: getModelPreferencesQueryKey(userKey, authEpoch),
    queryFn: async () => {
      const response = await aiService.getModelPreferences();
      return response ?? [];
    },
    enabled,
  });

  const preferences = (query.data ?? []) as UserModelPreference[];

  const getPreferredAiId = (featureCode: ModelFeatureCode): number | null =>
    preferences.find((item) => item.featureCode === featureCode)?.aiId ?? null;

  return {
    ...query,
    preferences,
    getPreferredAiId,
  };
}

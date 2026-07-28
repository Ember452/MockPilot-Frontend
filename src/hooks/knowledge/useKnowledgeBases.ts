import { useCallback } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  knowledgeService,
  type CreateKnowledgeBaseParams,
} from "@/services/knowledgeService";
import type { KnowledgeBase } from "@/types/knowledge";
import { useAppSelector } from "@/store/hooks";

export const KNOWLEDGE_BASES_QUERY_KEY = ["knowledge-bases"] as const;

export function useKnowledgeBases(options: { enabled?: boolean } = {}) {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAppSelector((state) => state.user);
  const enabled = (options.enabled ?? true) && isAuthenticated;

  const listQuery = useQuery({
    queryKey: KNOWLEDGE_BASES_QUERY_KEY,
    queryFn: async () => knowledgeService.listKnowledgeBases(),
    enabled,
  });

  const invalidate = useCallback(
    () => queryClient.invalidateQueries({ queryKey: KNOWLEDGE_BASES_QUERY_KEY }),
    [queryClient],
  );

  const createMutation = useMutation({
    mutationFn: (params: CreateKnowledgeBaseParams) =>
      knowledgeService.createKnowledgeBase(params),
    onSuccess: () => invalidate(),
  });

  const deleteMutation = useMutation({
    mutationFn: (kbId: number) => knowledgeService.deleteKnowledgeBase(kbId),
    onSuccess: () => invalidate(),
  });

  const knowledgeBases: KnowledgeBase[] = listQuery.data ?? [];

  return {
    knowledgeBases,
    isLoading: listQuery.isLoading,
    refetch: listQuery.refetch,
    createKnowledgeBase: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    deleteKnowledgeBase: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  };
}

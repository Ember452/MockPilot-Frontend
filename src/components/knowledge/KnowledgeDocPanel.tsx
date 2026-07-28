import { useCallback, useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  FileText,
  Hammer,
  Loader2,
  RefreshCw,
  Trash2,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/layout/sidebar/ConfirmDialog";
import { knowledgeService } from "@/services/knowledgeService";
import { KNOWLEDGE_BASES_QUERY_KEY } from "@/hooks/knowledge/useKnowledgeBases";
import { DOC_STATUS, getDocStatusLabel } from "@/types/knowledge";
import { cn } from "@/lib/utils";
import { useAppSelector } from "@/store/hooks";
import { toast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

const ACCEPT_FILE_TYPES = ".txt,.md,.pdf,.doc,.docx";

const getDocumentsQueryKey = (kbId: number) => ["kb-documents", kbId] as const;

const getRebuildStatusQueryKey = (kbId: number) =>
  ["kb-rebuild-status", kbId] as const;

const statusBadgeClass = (status: number) => {
  if (status === DOC_STATUS.processing) {
    return "bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400";
  }
  if (status === DOC_STATUS.completed) {
    return "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400";
  }
  return "bg-red-50 text-red-500 dark:bg-red-900/30 dark:text-red-400";
};

const formatFileSize = (size: number) => {
  if (!Number.isFinite(size) || size <= 0) return "-";
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
};

type KnowledgeDocPanelProps = {
  kbId: number;
};

export function KnowledgeDocPanel({ kbId }: KnowledgeDocPanelProps) {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAppSelector((state) => state.user);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [deletingDocId, setDeletingDocId] = useState<string | null>(null);
  const [rebuildConfirmOpen, setRebuildConfirmOpen] = useState(false);
  const [rebuildStarting, setRebuildStarting] = useState(false);

  const {
    data: documents = [],
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: getDocumentsQueryKey(kbId),
    queryFn: async () => knowledgeService.listDocuments(kbId),
    enabled: isAuthenticated && Number.isFinite(kbId),
    // 存在处理中的文档时轮询 ETL 状态，否则不轮询
    refetchInterval: (query) =>
      (query.state.data ?? []).some(
        (doc) => doc.status === DOC_STATUS.processing,
      )
        ? 5000
        : false,
  });

  const { data: rebuildStatus } = useQuery({
    queryKey: getRebuildStatusQueryKey(kbId),
    queryFn: async () => knowledgeService.getRebuildStatus(kbId),
    enabled: isAuthenticated && Number.isFinite(kbId),
    // 重建进行中时轮询进度
    refetchInterval: (query) => (query.state.data?.rebuilding ? 2000 : false),
  });
  const rebuilding = rebuildStatus?.rebuilding ?? false;
  const rebuildProgress = rebuildStatus?.progress ?? null;

  const invalidateAll = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: getDocumentsQueryKey(kbId) }),
      queryClient.invalidateQueries({ queryKey: KNOWLEDGE_BASES_QUERY_KEY }),
    ]);
  }, [kbId, queryClient]);

  // 重建结束后刷新文档列表（状态/分块数可能变化）
  const prevRebuildingRef = useRef(false);
  useEffect(() => {
    if (prevRebuildingRef.current && !rebuilding) {
      void invalidateAll();
      toast({ variant: "success", title: "索引重建完成" });
    }
    prevRebuildingRef.current = rebuilding;
  }, [rebuilding, invalidateAll]);

  const handleRebuild = useCallback(async () => {
    setRebuildStarting(true);
    try {
      await knowledgeService.rebuildIndex(kbId);
      setRebuildConfirmOpen(false);
      await queryClient.invalidateQueries({
        queryKey: getRebuildStatusQueryKey(kbId),
      });
      toast({
        variant: "success",
        title: "重建已启动",
        description: "重建期间知识库检索可能降级为通用对话",
      });
    } catch (error) {
      console.error("Failed to start rebuild:", error);
      toast({
        variant: "destructive",
        title: "重建启动失败",
        description: error instanceof Error ? error.message : "请稍后重试",
      });
    } finally {
      setRebuildStarting(false);
    }
  }, [kbId, queryClient]);

  const handleUpload = useCallback(
    async (file: File) => {
      setUploading(true);
      try {
        await knowledgeService.uploadDocument(kbId, file);
        await invalidateAll();
        toast({
          variant: "success",
          title: "文档已上传",
          description: `${file.name} 正在解析处理中`,
        });
      } catch (error) {
        console.error("Failed to upload document:", error);
        toast({
          variant: "destructive",
          title: "上传失败",
          description: error instanceof Error ? error.message : "请稍后重试",
        });
      } finally {
        setUploading(false);
      }
    },
    [invalidateAll, kbId],
  );

  const handleDelete = useCallback(
    async (docId: string) => {
      setDeletingDocId(docId);
      try {
        await knowledgeService.deleteDocument(kbId, docId);
        await invalidateAll();
      } catch (error) {
        console.error("Failed to delete document:", error);
        toast({
          variant: "destructive",
          title: "删除文档失败",
          description: error instanceof Error ? error.message : "请稍后重试",
        });
      } finally {
        setDeletingDocId(null);
      }
    },
    [invalidateAll, kbId],
  );

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 border-b dark:border-white/10">
        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
          文档管理
        </span>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
            onClick={() => refetch()}
            disabled={isFetching}
            title="刷新"
          >
            <RefreshCw className={cn("w-3.5 h-3.5", isFetching && "animate-spin")} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
            onClick={() => setRebuildConfirmOpen(true)}
            disabled={rebuilding || rebuildStarting}
            title="重建索引"
          >
            {rebuilding ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Hammer className="w-3.5 h-3.5" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-primary hover:text-primary/80"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading || rebuilding}
            title="上传文档"
          >
            {uploading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5" />
            )}
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPT_FILE_TYPES}
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                void handleUpload(file);
              }
              e.target.value = "";
            }}
          />
        </div>
      </div>

      {rebuilding && (
        <div className="px-4 py-2 border-b dark:border-white/10 bg-amber-50/60 dark:bg-amber-900/20">
          <div className="flex items-center gap-2 text-[11px] text-amber-700 dark:text-amber-400">
            <Loader2 className="w-3 h-3 animate-spin shrink-0" />
            <span>
              索引重建中
              {rebuildProgress
                ? ` ${rebuildProgress.done + rebuildProgress.skipped}/${rebuildProgress.total}` +
                  (rebuildProgress.skipped > 0
                    ? `（跳过 ${rebuildProgress.skipped}）`
                    : "")
                : "…"}
              ，期间暂停上传/删除
            </span>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="rounded-lg border border-slate-200 dark:border-white/10 p-2.5"
              >
                <div className="flex items-start gap-2">
                  <Skeleton className="h-4 w-4 rounded" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-3 w-3/4" />
                    <Skeleton className="h-2.5 w-1/3" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : documents.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-400 dark:text-slate-500">
            暂无文档，点击右上角上传
          </div>
        ) : (
          documents.map((doc) => (
            <div
              key={doc.docId || doc.id}
              className="rounded-lg border border-slate-200 dark:border-white/10 p-2.5 hover:border-primary/40 hover:bg-primary/[0.03] dark:hover:border-primary/40 transition-colors"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2 min-w-0">
                  <FileText className="w-4 h-4 mt-0.5 shrink-0 text-slate-400" />
                  <div className="min-w-0">
                    <div
                      className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate"
                      title={doc.fileName}
                    >
                      {doc.fileName}
                    </div>
                    <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-400 dark:text-slate-500">
                      <span>{formatFileSize(doc.fileSize)}</span>
                      <span>{doc.chunkCount ?? 0} 分块</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px]",
                      statusBadgeClass(doc.status),
                    )}
                  >
                    {doc.status === DOC_STATUS.processing && (
                      <Loader2 className="w-2.5 h-2.5 animate-spin" />
                    )}
                    {getDocStatusLabel(doc.status)}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 text-slate-300 hover:text-red-500 dark:text-slate-600 dark:hover:text-red-400"
                    onClick={() => void handleDelete(doc.docId)}
                    disabled={deletingDocId === doc.docId || rebuilding}
                    title="删除文档"
                  >
                    {deletingDocId === doc.docId ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Trash2 className="w-3 h-3" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <ConfirmDialog
        open={rebuildConfirmOpen}
        onOpenChange={setRebuildConfirmOpen}
        title="重建索引"
        description="将删除并重新生成该知识库的全部向量索引，重建期间检索可能降级为通用对话，且无法上传/删除文档。早期未留存原始文件的文档将被标记为失败。确定继续？"
        confirmLabel="开始重建"
        onConfirm={() => void handleRebuild()}
        loading={rebuildStarting}
        destructive={false}
      />
    </div>
  );
}

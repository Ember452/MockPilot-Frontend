import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart3,
  BookOpen,
  FileText,
  Layers,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import { useKnowledgeBases } from "@/hooks/knowledge/useKnowledgeBases";
import { buildKnowledgeWorkspacePath } from "@/hooks/knowledge/useKnowledgeWorkspaceController";
import { ROUTES } from "@/lib/constants";
import type { KnowledgeBase } from "@/types/knowledge";

const formatDate = (value: string) => {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
};

export default function KnowledgeListPage() {
  const navigate = useNavigate();
  const {
    knowledgeBases,
    isLoading,
    createKnowledgeBase,
    isCreating,
    deleteKnowledgeBase,
    isDeleting,
  } = useKnowledgeBases();

  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<KnowledgeBase | null>(null);

  const handleCreate = async () => {
    const nextName = name.trim();
    if (!nextName || isCreating) return;
    try {
      await createKnowledgeBase({
        name: nextName,
        description: description.trim(),
      });
      setCreateOpen(false);
      setName("");
      setDescription("");
      toast({ variant: "success", title: "知识库已创建", description: nextName });
    } catch (error) {
      console.error("Failed to create knowledge base:", error);
      toast({
        variant: "destructive",
        title: "创建失败",
        description: error instanceof Error ? error.message : "请稍后重试",
      });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget || isDeleting) return;
    try {
      await deleteKnowledgeBase(deleteTarget.id);
      setDeleteTarget(null);
      toast({ variant: "success", title: "知识库已删除", description: deleteTarget.name });
    } catch (error) {
      console.error("Failed to delete knowledge base:", error);
      toast({
        variant: "destructive",
        title: "删除失败",
        description: error instanceof Error ? error.message : "请稍后重试",
      });
    }
  };

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-5xl px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-semibold text-slate-800 dark:text-slate-100">
              知识库
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              上传文档构建专属知识库，在工作区中开启基于知识库的对话
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              className="gap-1.5 rounded-full px-4"
              onClick={() => navigate(ROUTES.knowledgeDashboard)}
            >
              <BarChart3 className="w-4 h-4" />
              观测看板
            </Button>
            <Button
              className="btn-glass btn-glass--brand gap-1.5 rounded-full px-5"
              onClick={() => setCreateOpen(true)}
            >
              <Plus className="w-4 h-4" />
              新建知识库
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="flex flex-col rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 p-4"
              >
                <div className="flex items-center gap-2">
                  <Skeleton className="h-9 w-9 rounded-lg" />
                  <Skeleton className="h-4 w-28" />
                </div>
                <Skeleton className="mt-3 h-3 w-full" />
                <Skeleton className="mt-1.5 h-3 w-2/3" />
                <div className="mt-3 flex items-center gap-3 border-t border-slate-100 dark:border-white/10 pt-3">
                  <Skeleton className="h-3 w-12" />
                  <Skeleton className="h-3 w-12" />
                  <Skeleton className="ml-auto h-3 w-16" />
                </div>
              </div>
            ))}
          </div>
        ) : knowledgeBases.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 dark:border-white/15 py-20 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
              <BookOpen className="w-8 h-8 text-primary" />
            </span>
            <p className="mt-4 text-sm font-medium text-slate-600 dark:text-slate-300">
              还没有知识库
            </p>
            <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
              上传文档构建专属知识库，在对话中获得基于文档的回答
            </p>
            <Button
              className="btn-glass btn-glass--brand mt-5 gap-1.5 rounded-full px-5"
              onClick={() => setCreateOpen(true)}
            >
              <Plus className="w-4 h-4" />
              创建第一个知识库
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {knowledgeBases.map((kb) => (
              <div
                key={kb.id}
                className="group relative flex flex-col rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 p-4 cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_10px_28px_-8px_rgba(57,150,174,0.25)] dark:hover:border-primary/40 dark:hover:shadow-[0_10px_28px_-8px_rgba(0,0,0,0.5)]"
                onClick={() => navigate(buildKnowledgeWorkspacePath(kb.id))}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 transition-transform duration-300 group-hover:scale-110 dark:bg-primary/20">
                      <BookOpen className="w-[18px] h-[18px] text-primary" />
                    </span>
                    <span
                      className="truncate text-sm font-medium text-slate-800 dark:text-slate-200"
                      title={kb.name}
                    >
                      {kb.name}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 shrink-0 opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-500 dark:text-slate-600 dark:hover:text-red-400"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteTarget(kb);
                    }}
                    title="删除知识库"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
                <p
                  className="mt-3 line-clamp-2 min-h-[2.5rem] text-xs text-slate-500 dark:text-slate-400"
                  title={kb.description}
                >
                  {kb.description || "暂无描述"}
                </p>
                <div className="mt-3 flex items-center gap-3 border-t border-slate-100 dark:border-white/10 pt-3 text-[11px] text-slate-400 dark:text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <FileText className="w-3 h-3" />
                    {kb.documentCount ?? 0} 文档
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Layers className="w-3 h-3" />
                    {kb.chunkCount ?? 0} 分块
                  </span>
                  <span className="ml-auto">{formatDate(kb.createTime)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 新建知识库对话框 */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>新建知识库</DialogTitle>
            <DialogDescription>
              创建后可在工作区上传文档并开启知识库对话
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="知识库名称（必填）"
              maxLength={50}
            />
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="描述（选填）"
              maxLength={200}
              rows={3}
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              className="rounded-full"
              onClick={() => setCreateOpen(false)}
              disabled={isCreating}
            >
              取消
            </Button>
            <Button
              className="btn-glass btn-glass--brand rounded-full px-5"
              onClick={() => void handleCreate()}
              disabled={!name.trim() || isCreating}
            >
              {isCreating && <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" />}
              创建
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 删除确认对话框 */}
      <Dialog
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>删除知识库</DialogTitle>
            <DialogDescription>
              确认删除「{deleteTarget?.name}」？其中的文档与向量数据将一并删除，该操作不可恢复。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              className="rounded-full"
              onClick={() => setDeleteTarget(null)}
              disabled={isDeleting}
            >
              取消
            </Button>
            <Button
              variant="destructive"
              className="btn-glass btn-glass--danger rounded-full px-5"
              onClick={() => void handleDelete()}
              disabled={isDeleting}
            >
              {isDeleting && <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" />}
              删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

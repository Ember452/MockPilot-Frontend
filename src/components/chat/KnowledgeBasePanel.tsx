import { useCallback, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAppSelector } from "@/store/hooks";
import { knowledgeService } from "@/services/knowledgeService";
import type { KnowledgeBase } from "@/types/knowledge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  BookOpen,
  Plus,
  Trash2,
  Upload,
  FileText,
  Loader2,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface KnowledgeBasePanelProps {
  selectedKbId: number | null;
  onSelect: (kbId: number | null) => void;
}

export function KnowledgeBasePanel({
  selectedKbId,
  onSelect,
}: KnowledgeBasePanelProps) {
  const [open, setOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [uploading, setUploading] = useState(false);
  const [creating, setCreating] = useState(false);
  const { isAuthenticated } = useAppSelector((state) => state.user);

  const {
    data: kbResponse,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["knowledge-bases"],
    queryFn: async () => knowledgeService.listKnowledgeBases(),
    enabled: open && isAuthenticated,
  });

  const knowledgeBases: KnowledgeBase[] = kbResponse ?? [];

  const handleCreate = useCallback(async () => {
    if (!newName.trim()) return;
    setCreating(true);
    try {
      await knowledgeService.createKnowledgeBase({
        name: newName.trim(),
        description: newDesc.trim(),
      });
      setNewName("");
      setNewDesc("");
      await refetch();
    } catch {
    } finally {
      setCreating(false);
    }
  }, [newName, newDesc, refetch]);

  const handleDelete = useCallback(
    async (kbId: number) => {
      try {
        await knowledgeService.deleteKnowledgeBase(kbId);
        if (selectedKbId === kbId) {
          onSelect(null);
        }
        await refetch();
      } catch {
      }
    },
    [selectedKbId, onSelect, refetch],
  );

  const handleUpload = useCallback(
    async (kbId: number, file: File) => {
      setUploading(true);
      try {
        await knowledgeService.uploadDocument(kbId, file);
        await refetch();
      } catch {
      } finally {
        setUploading(false);
      }
    },
    [refetch],
  );

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant={selectedKbId ? "default" : "ghost"}
          size="sm"
          className={cn(
            "gap-2",
            selectedKbId
              ? "bg-indigo-50 text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-400 dark:hover:bg-indigo-900/50"
              : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200",
          )}
        >
          <BookOpen className="w-4 h-4" />
          <span className="text-sm">
            {selectedKbId
              ? knowledgeBases.find((kb) => kb.id === selectedKbId)?.name ??
                "知识库"
              : "知识库"}
          </span>
          {selectedKbId && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onSelect(null);
              }}
              className="ml-1 rounded-full hover:bg-indigo-200 p-0.5"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[400px] sm:w-[480px] p-0">
        <SheetHeader className="p-4 border-b">
          <SheetTitle className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-500" />
            知识库管理
          </SheetTitle>
        </SheetHeader>
        <div className="flex flex-col h-full">
          <div className="p-4 border-b space-y-3">
            <div className="space-y-2">
              <Label htmlFor="kb-name" className="text-xs font-medium text-slate-500 dark:text-slate-400">
                创建新知识库
              </Label>
              <Input
                id="kb-name"
                placeholder="知识库名称"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="h-9"
              />
              <Input
                placeholder="描述（可选）"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                className="h-9"
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={handleCreate}
              disabled={!newName.trim() || creating}
            >
              {creating ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Plus className="w-4 h-4 mr-2" />
              )}
              创建知识库
            </Button>
          </div>

          <ScrollArea className="flex-1 p-4">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-5 h-5 animate-spin text-slate-400 dark:text-slate-500" />
              </div>
            ) : knowledgeBases.length === 0 ? (
              <div className="text-center py-12 text-sm text-slate-400 dark:text-slate-500">
                暂无知识库，请先创建一个
              </div>
            ) : (
              <div className="space-y-3">
                {knowledgeBases.map((kb) => (
                  <KnowledgeBaseCard
                    key={kb.id}
                    kb={kb}
                    isSelected={selectedKbId === kb.id}
                    uploading={uploading}
                    onSelect={() => {
                      onSelect(selectedKbId === kb.id ? null : kb.id);
                    }}
                    onDelete={() => handleDelete(kb.id)}
                    onUpload={(file) => handleUpload(kb.id, file)}
                  />
                ))}
              </div>
            )}
          </ScrollArea>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function KnowledgeBaseCard({
  kb,
  isSelected,
  uploading,
  onSelect,
  onDelete,
  onUpload,
}: {
  kb: KnowledgeBase;
  isSelected: boolean;
  uploading: boolean;
  onSelect: () => void;
  onDelete: () => void;
  onUpload: (file: File) => void;
}) {
  const hiddenInputId = `kb-upload-${kb.id}`;

  return (
    <div
      className={cn(
        "rounded-lg border p-3 transition-colors",
        isSelected
          ? "border-indigo-300 bg-indigo-50/50 dark:border-indigo-500/30 dark:bg-indigo-900/20"
          : "border-slate-200 hover:border-slate-300 dark:border-white/10 dark:hover:border-white/20",
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <button
            onClick={onSelect}
            className="text-sm font-medium text-slate-800 hover:text-indigo-600 dark:text-slate-200 dark:hover:text-indigo-400 text-left truncate w-full"
          >
            {kb.name}
          </button>
          {kb.description && (
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5 truncate">
              {kb.description}
            </p>
          )}
          <div className="flex items-center gap-3 mt-2 text-xs text-slate-400 dark:text-slate-500">
            <span className="flex items-center gap-1">
              <FileText className="w-3 h-3" />
              {kb.documentCount ?? 0} 文档
            </span>
            <span>{kb.chunkCount ?? 0} 分块</span>
          </div>
        </div>
        <div className="flex items-center gap-1 ml-2">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-slate-400 hover:text-indigo-600"
            disabled={uploading}
            onClick={() => document.getElementById(hiddenInputId)?.click()}
            title="上传文档"
          >
            <Upload className="w-3.5 h-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-slate-400 hover:text-red-500"
            onClick={onDelete}
            title="删除知识库"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
          <input
            id={hiddenInputId}
            type="file"
            accept=".txt,.md,.pdf,.doc,.docx"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                onUpload(file);
              }
            }}
          />
        </div>
      </div>
    </div>
  );
}

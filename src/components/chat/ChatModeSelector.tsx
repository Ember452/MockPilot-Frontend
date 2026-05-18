import { BookOpen, Check, ChevronDown, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { ChatMode, ChatModeOption } from "@/types/knowledge";
import { useState } from "react";

const MODE_OPTIONS: ChatModeOption[] = [
  {
    value: "normal",
    label: "普通对话",
    description: "多模型通用 AI 对话",
  },
  {
    value: "rag",
    label: "知识库对话",
    description: "基于知识库文档的 RAG 智能问答",
  },
];

interface ChatModeSelectorProps {
  mode: ChatMode;
  onChange: (mode: ChatMode) => void;
}

export function ChatModeSelector({ mode, onChange }: ChatModeSelectorProps) {
  const [open, setOpen] = useState(false);
  const current = MODE_OPTIONS.find((m) => m.value === mode) ?? MODE_OPTIONS[0];

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          role="combobox"
          aria-expanded={open}
          className="gap-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-white/10 px-3 h-9"
        >
          {mode === "rag" ? (
            <BookOpen className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
          ) : (
            <MessageCircle className="w-4 h-4 text-slate-500 dark:text-slate-400" />
          )}
          <span className="text-sm font-medium">{current.label}</span>
          <ChevronDown className="w-3 h-3 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[220px] p-1 dark:bg-slate-900 dark:border-white/10" align="start">
        <div className="space-y-1">
          {MODE_OPTIONS.map((option) => (
            <Button
              key={option.value}
              variant="ghost"
              className={cn(
                "w-full justify-start px-3 h-auto py-2",
                mode === option.value && "bg-slate-100 dark:bg-white/10",
              )}
              onClick={() => {
                onChange(option.value);
                setOpen(false);
              }}
            >
              <div className="flex items-start gap-3 w-full">
                <div className="mt-0.5">
                  {option.value === "rag" ? (
                    <BookOpen className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
                  ) : (
                    <MessageCircle className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                  )}
                </div>
                <div className="flex-1 text-left">
                  <div
                    className={cn(
                      "text-sm font-medium",
                      mode === option.value
                        ? "text-indigo-600 dark:text-indigo-400"
                        : "text-slate-700 dark:text-slate-300",
                    )}
                  >
                    {option.label}
                  </div>
                  <div className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                    {option.description}
                  </div>
                </div>
                {mode === option.value && (
                  <Check className="ml-2 h-3 w-3 text-indigo-600 dark:text-indigo-400 mt-0.5" />
                )}
              </div>
            </Button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

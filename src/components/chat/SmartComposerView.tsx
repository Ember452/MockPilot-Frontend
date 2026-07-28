import { Mic, Plus, Send } from "lucide-react";
import { useTextareaAutosize } from "@/hooks/useTextareaAutosize";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import LaunchButton from "@/components/ui/LaunchButton";
import { Textarea } from "@/components/ui/textarea";

export type SmartComposerViewProps = {
  value: string;
  onChange: (value: string) => void;
  onSend?: () => void;
  placeholder?: string;
  disabled?: boolean;
  showDefaultLeading?: boolean;
  showVoiceButton?: boolean;
  leading?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
  isRecording?: boolean;
  onMicClick?: (event: React.MouseEvent) => void;
};

export default function SmartComposerView({
  value,
  onChange,
  onSend,
  placeholder = "今天我能怎么帮助你？",
  disabled = false,
  showDefaultLeading = true,
  showVoiceButton = true,
  leading,
  actions,
  className,
  isRecording = false,
  onMicClick,
}: SmartComposerViewProps) {
  const textareaRef = useTextareaAutosize(value);

  return (
    <div
      className={cn(
        "composer-shell relative flex flex-col gap-2 rounded-3xl",
        className,
        isRecording && "!border-slate-400 dark:!border-slate-500",
      )}
    >
      <div className="flex w-full items-center px-4 pb-2 pt-4">
        <Textarea
          ref={textareaRef}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={isRecording ? "正在倾听中..." : placeholder}
          rows={1}
          className="min-h-[44px] max-h-[200px] flex-1 resize-none border-0 bg-transparent px-0 py-2 text-lg shadow-none placeholder:text-slate-400 dark:placeholder:text-slate-500 dark:text-slate-200 focus-visible:ring-0 focus-visible:ring-offset-0"
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              onSend?.();
            }
          }}
          disabled={disabled || isRecording}
        />
      </div>

      <div className="flex items-center justify-between px-4 pb-3">
        <div className="flex items-center gap-2">
          {leading
            ? leading
            : showDefaultLeading && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 rounded-full text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/10"
                  disabled={disabled || isRecording}
                  type="button"
                >
                  <Plus className="h-5 w-5" />
                </Button>
              )}
        </div>

        <div className="flex items-center gap-2">
          {actions}
          {showVoiceButton && (
            <span className="relative inline-flex">
              {isRecording && (
                <span className="absolute inset-0 rounded-full bg-red-500/40 sketchpad-recording-ping" />
              )}
              <Button
                variant={isRecording ? "destructive" : "ghost"}
                size="icon"
                className={cn(
                  "h-9 w-9 rounded-full transition-all relative",
                  isRecording
                    ? "bg-red-500 text-white hover:bg-red-600 sketchpad-mic-active shadow-[0_0_12px_rgba(239,68,68,0.5)]"
                    : "text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/10",
                )}
                onClick={onMicClick}
                type="button"
                disabled={disabled}
              >
                <Mic className="h-5 w-5" />
              </Button>
            </span>
          )}
          <LaunchButton
            size="sm"
            label="发送"
            onClick={() => onSend?.()}
            disabled={disabled || isRecording || !value.trim()}
            icon={<Send className="h-4 w-4" />}
          />
        </div>
      </div>
    </div>
  );
}

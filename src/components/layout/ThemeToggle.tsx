import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";

type ThemeToggleProps = {
  isCollapsed?: boolean;
  className?: string;
};

export default function ThemeToggle({ isCollapsed, className }: ThemeToggleProps) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className={cn(
        "flex items-center justify-center rounded-lg p-2 transition-colors",
        "hover:bg-slate-100 dark:hover:bg-white/10",
        "text-slate-500 dark:text-slate-400",
        isCollapsed ? "mx-auto" : "w-full gap-2 px-3",
        className,
      )}
      title={isDark ? "切换亮色模式" : "切换暗色模式"}
    >
      {isDark ? (
        <Sun className="h-4 w-4 shrink-0" />
      ) : (
        <Moon className="h-4 w-4 shrink-0" />
      )}
      {!isCollapsed && (
        <span className="text-xs">{isDark ? "亮色模式" : "暗色模式"}</span>
      )}
    </button>
  );
}

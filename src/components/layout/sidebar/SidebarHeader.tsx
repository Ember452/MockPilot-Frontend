import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { APP_BRAND_NAME } from "@/lib/branding";
import { cn } from "@/lib/utils";

type SidebarHeaderProps = {
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
};

export default function SidebarHeader({
  isCollapsed,
  onToggleCollapse,
}: SidebarHeaderProps) {
  return (
    <div
      className={cn(
        "flex items-center px-4 py-4",
        isCollapsed ? "justify-center" : "justify-between",
      )}
    >
      <div
        className={cn(
          "flex items-center gap-2",
          isCollapsed && "w-full justify-center",
        )}
      >
        <img
          src="/mockpilot-mark.png"
          alt={APP_BRAND_NAME}
          className="h-7 w-7 rounded-full border border-slate-200 dark:border-white/10 object-cover"
        />
        {!isCollapsed && (
          <span className="bg-gradient-to-r from-brand-from to-brand-to bg-clip-text text-sm font-medium text-transparent">
            {APP_BRAND_NAME}
          </span>
        )}
      </div>
      {/* 折叠态的展开按钮移到 SidebarFooter，这里只在展开态显示折叠按钮 */}
      {onToggleCollapse && !isCollapsed && (
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={onToggleCollapse}
          aria-label="折叠侧栏"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}

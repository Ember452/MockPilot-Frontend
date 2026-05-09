import { ChevronLeft, ChevronRight } from "lucide-react";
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
          src="/xunzhi-mark.svg"
          alt={APP_BRAND_NAME}
          className="h-7 w-7 rounded-full border border-slate-200 dark:border-white/10 object-cover"
        />
        {!isCollapsed && (
          <span className="bg-gradient-to-r from-blue-600 to-slate-900 dark:from-blue-400 dark:to-slate-200 bg-clip-text text-sm font-medium text-transparent">
            {APP_BRAND_NAME}
          </span>
        )}
      </div>
      {onToggleCollapse && (
        <Button
          variant="ghost"
          size="icon"
          className={cn("h-7 w-7", isCollapsed && "absolute right-2 top-4")}
          onClick={onToggleCollapse}
        >
          {isCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </Button>
      )}
    </div>
  );
}

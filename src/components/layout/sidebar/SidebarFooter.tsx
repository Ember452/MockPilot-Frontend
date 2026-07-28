import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useSidebarFooterController } from "@/hooks/layout/useSidebarFooterController";
import SidebarGuestEntry from "@/components/layout/sidebar/SidebarGuestEntry";
import SidebarUserMenu from "@/components/layout/sidebar/SidebarUserMenu";
import ThemeToggle from "@/components/layout/ThemeToggle";

type SidebarFooterProps = {
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
};

export default function SidebarFooter({
  isCollapsed,
  onToggleCollapse,
}: SidebarFooterProps) {
  const { isAuthenticated, currentUser, userInitials, handleLogout } =
    useSidebarFooterController();

  return (
    <div
      className={cn(
        "border-t border-slate-200 bg-slate-50 px-2 pb-4 pt-2",
        "dark:bg-transparent dark:border-white/10",
      )}
    >
      {/* 折叠态顶部：展开侧栏按钮 */}
      {isCollapsed && onToggleCollapse && (
        <div className="mb-2 flex justify-center">
          <Button
            variant="ghost"
            size="icon"
            className="side-tip h-9 w-9 rounded-full text-slate-500 transition-all duration-200 hover:bg-brand-from/10 hover:text-brand-to dark:text-slate-400 dark:hover:bg-brand-from/15 dark:hover:text-brand-from"
            data-tip="展开侧栏"
            onClick={onToggleCollapse}
            type="button"
            aria-label="展开侧栏"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
      <div className={cn(!isCollapsed && "mb-2")}>
        <ThemeToggle isCollapsed={isCollapsed} />
      </div>
      {isAuthenticated ? (
        <SidebarUserMenu
          isCollapsed={isCollapsed}
          avatar={currentUser?.avatar}
          username={currentUser?.username}
          mail={currentUser?.mail}
          phone={currentUser?.phone}
          userInitials={userInitials}
          onLogout={handleLogout}
        />
      ) : (
        <SidebarGuestEntry isCollapsed={isCollapsed} />
      )}
    </div>
  );
}

import { Link, useLocation } from "react-router-dom";
import { BarChart3, BookOpen, GraduationCap, MessageSquare, Settings2, Video } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";

type SidebarNavProps = {
  isCollapsed?: boolean;
};

const NAV_ITEMS: { path: string; label: string; icon: LucideIcon }[] = [
  { path: ROUTES.chat, label: "新对话", icon: MessageSquare },
  { path: ROUTES.knowledge, label: "知识库", icon: BookOpen },
  { path: ROUTES.knowledgeDashboard, label: "观测看板", icon: BarChart3 },
  { path: ROUTES.interviewIntro, label: "AI 面试", icon: Video },
  { path: ROUTES.review, label: "复习中心", icon: GraduationCap },
  { path: ROUTES.modelSettings, label: "模型设置", icon: Settings2 },
];

// 新对话/知识库均含子路由，激活态按前缀匹配
const PREFIX_MATCH_PATHS: string[] = [ROUTES.chat, ROUTES.knowledge];

export default function SidebarNav({ isCollapsed }: SidebarNavProps) {
  const location = useLocation();
  const isActive = (path: string) => {
    // 看板是知识库的子路径，需精确匹配且不让知识库项同时激活
    if (path === ROUTES.knowledgeDashboard) {
      return location.pathname === path;
    }
    if (path === ROUTES.knowledge && location.pathname === ROUTES.knowledgeDashboard) {
      return false;
    }
    return PREFIX_MATCH_PATHS.includes(path)
      ? location.pathname === path ||
          location.pathname.startsWith(`${path}/`)
      : location.pathname === path;
  };

  return (
    <div className="px-3">
      <div className="space-y-1">
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.path);
          const Icon = item.icon;
          return (
            <Link key={item.path} to={item.path} className="group block">
              <Button
                variant="ghost"
                className={cn(
                  "side-tip relative h-9 w-full rounded-full transition-all duration-200",
                  isCollapsed ? "justify-center hover:translate-x-0.5" : "justify-start",
                  active
                    ? "bg-brand-from/10 text-brand-to dark:bg-brand-from/15 dark:text-brand-from"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white",
                )}
                data-tip={isCollapsed ? item.label : undefined}
              >
                {/* 激活态左侧品牌青指示条 */}
                {active && (
                  <span className="absolute left-1 top-1/2 h-5 w-1 -translate-y-1/2 rounded-full bg-gradient-to-b from-brand-from to-brand-to" />
                )}
                <Icon
                  className={cn(
                    "h-4 w-4 transition-transform duration-200 group-hover:scale-110",
                    !isCollapsed && "mr-2",
                  )}
                />
                {!isCollapsed && item.label}
              </Button>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

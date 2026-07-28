import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type SidebarSearchProps = {
  isCollapsed?: boolean;
  value?: string;
  onChange?: (value: string) => void;
  onToggleCollapse?: () => void;
};

export default function SidebarSearch({
  isCollapsed,
  value = "",
  onChange,
  onToggleCollapse,
}: SidebarSearchProps) {
  // 折叠态：渲染为搜索图标按钮，点击展开侧栏
  if (isCollapsed) {
    return (
      <div className="px-3 pb-2 pt-1">
        <Button
          variant="ghost"
          className="side-tip h-9 w-full justify-center rounded-full text-slate-500 transition-all duration-200 hover:bg-brand-from/10 hover:text-brand-to dark:text-slate-400 dark:hover:bg-brand-from/15 dark:hover:text-brand-from"
          data-tip="搜索"
          onClick={onToggleCollapse}
          type="button"
          aria-label="搜索"
        >
          <Search className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="px-4 pb-4">
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
        <Input
          placeholder="搜索会话或面试记录"
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          className="pl-9 h-9 rounded-full bg-slate-50 border-slate-100 dark:bg-white/5 dark:border-white/10 dark:text-slate-200 dark:placeholder:text-slate-500"
        />
      </div>
    </div>
  );
}

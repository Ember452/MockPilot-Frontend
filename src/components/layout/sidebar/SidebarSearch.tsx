import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

type SidebarSearchProps = {
  isCollapsed?: boolean;
  value?: string;
  onChange?: (value: string) => void;
};

export default function SidebarSearch({ isCollapsed, value = "", onChange }: SidebarSearchProps) {
  if (isCollapsed) return null;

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
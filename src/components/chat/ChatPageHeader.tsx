import { APP_BRAND_NAME } from "@/lib/branding";
import type { ReactNode } from "react";

type ChatPageHeaderProps = {
  selectedModelName?: string;
  children?: ReactNode;
};

export default function ChatPageHeader({
  selectedModelName,
  children,
}: ChatPageHeaderProps) {
  return (
    <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white/50 dark:bg-white/5 dark:border-white/10 px-6 py-4 backdrop-blur-sm">
      <div className="flex items-center gap-2">
        <img
          src="/xunzhi-mark.svg"
          alt={APP_BRAND_NAME}
          className="h-8 w-8 rounded-full border border-slate-200 dark:border-white/10 object-cover"
        />
        <h2 className="bg-gradient-to-r from-blue-600 to-slate-900 dark:from-blue-400 dark:to-slate-200 bg-clip-text font-semibold text-transparent">{APP_BRAND_NAME}</h2>
        {selectedModelName ? (
          <span className="rounded-full bg-indigo-50 dark:bg-indigo-900/30 px-2 py-0.5 text-xs font-medium text-indigo-600 dark:text-indigo-400">
            {selectedModelName}
          </span>
        ) : null}
      </div>
      {children}
    </div>
  );
}

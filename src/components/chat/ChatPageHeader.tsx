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
          src="/mockpilot-mark.png"
          alt={APP_BRAND_NAME}
          className="h-8 w-8 rounded-full border border-slate-200 dark:border-white/10 object-cover"
        />
        <h2 className="bg-gradient-to-r from-brand-from to-brand-to bg-clip-text font-semibold text-transparent">{APP_BRAND_NAME}</h2>
        {selectedModelName ? (
          <span className="rounded-full bg-primary/10 dark:bg-primary/20 px-2 py-0.5 text-xs font-medium text-primary">
            {selectedModelName}
          </span>
        ) : null}
      </div>
      {children}
    </div>
  );
}

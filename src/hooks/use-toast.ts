import * as React from "react";

import type { ToastProps } from "@/components/ui/toast";

// 精简版 shadcn use-toast：全局 store + 单实例上限，满足"成功/失败提示"场景
const TOAST_LIMIT = 3;
const TOAST_REMOVE_DELAY = 5000;

type ToasterToast = ToastProps & {
  id: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
};

let count = 0;
const genId = () => {
  count = (count + 1) % Number.MAX_SAFE_INTEGER;
  return count.toString();
};

type State = { toasts: ToasterToast[] };

const listeners: Array<(state: State) => void> = [];
let memoryState: State = { toasts: [] };
const timeouts = new Map<string, ReturnType<typeof setTimeout>>();

function setState(next: State) {
  memoryState = next;
  listeners.forEach((listener) => listener(memoryState));
}

function dismiss(toastId?: string) {
  setState({
    toasts: memoryState.toasts.map((t) =>
      toastId === undefined || t.id === toastId ? { ...t, open: false } : t,
    ),
  });
}

function remove(toastId: string) {
  const timeout = timeouts.get(toastId);
  if (timeout) {
    clearTimeout(timeout);
  }
  timeouts.delete(toastId);
  setState({ toasts: memoryState.toasts.filter((t) => t.id !== toastId) });
}

type ToastOptions = Omit<ToasterToast, "id">;

function toast(options: ToastOptions) {
  const id = genId();
  const newToast: ToasterToast = {
    ...options,
    id,
    open: true,
    onOpenChange: (open) => {
      if (!open) {
        dismiss(id);
        // 等退场动画结束后移除
        setTimeout(() => remove(id), 300);
      }
    },
  };
  setState({ toasts: [newToast, ...memoryState.toasts].slice(0, TOAST_LIMIT) });
  timeouts.set(
    id,
    setTimeout(() => {
      dismiss(id);
      setTimeout(() => remove(id), 300);
    }, TOAST_REMOVE_DELAY),
  );
  return { id, dismiss: () => dismiss(id) };
}

function useToast() {
  const [state, setLocalState] = React.useState<State>(memoryState);

  React.useEffect(() => {
    listeners.push(setLocalState);
    return () => {
      const index = listeners.indexOf(setLocalState);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    };
  }, []);

  return { ...state, toast, dismiss };
}

export { useToast, toast };

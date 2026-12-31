"use client";

import { useToast } from "@/components/feedback/toaster";

/** Changes a saved report or template on the console, reloads the list, and says how it went. */
export function useLayoutAction(onLayoutsChanged: () => void) {
  const { show } = useToast();
  return async (work: () => Promise<unknown>, done: string): Promise<void> => {
    try {
      await work();
      onLayoutsChanged();
      show({ tone: "ok", title: done });
    } catch (failure) {
      show({ tone: "failed", title: "That did not work", detail: failure instanceof Error ? failure.message : undefined });
    }
  };
}

"use client";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";
import { useMedia } from "./store";

export const WIDE = "(min-width: 901px)";

/**
 * The open tab and the open item live in the address, so a reload keeps them.
 * On a phone the panel covers the list, so opening one adds a step that Back takes away again.
 */
export function usePlace() {
  const params = useSearchParams();
  const wide = useMedia(WIDE);
  const pushed = useRef(false);
  const open = params.get("buka");
  const tab = params.get("tab");
  useEffect(() => { if (!open) pushed.current = false; }, [open]);

  const go = useCallback((next: { tab?: string | null; open?: string | null }) => {
    const query = new URLSearchParams(window.location.search);
    const had = query.has("buka");
    for (const [key, value] of [["tab", next.tab], ["buka", next.open]] as const) {
      if (value === undefined) continue;
      if (value) query.set(key, value);
      else query.delete(key);
    }
    const url = `${window.location.pathname}?${query}`;
    if (!wide && !had && next.open) {
      pushed.current = true;
      window.history.pushState(null, "", url);
    } else window.history.replaceState(null, "", url);
  }, [wide]);

  const close = useCallback(() => {
    if (pushed.current) window.history.back();
    else go({ open: null });
  }, [go]);
  return { tab, open, wide, go, close };
}

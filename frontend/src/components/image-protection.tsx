"use client";

import { useEffect } from "react";

/**
 * Deters casual image reuse: disables the context menu and native drag on
 * photographs while leaving text selectable. Not a security boundary.
 */
export function ImageProtection({ enabled = true }: { enabled?: boolean }) {
  useEffect(() => {
    if (!enabled) return undefined;

    const onContextMenu = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("img, [data-protected-image]")) {
        event.preventDefault();
      }
    };
    const onDragStart = (event: DragEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("img")) event.preventDefault();
    };

    document.addEventListener("contextmenu", onContextMenu);
    document.addEventListener("dragstart", onDragStart);
    return () => {
      document.removeEventListener("contextmenu", onContextMenu);
      document.removeEventListener("dragstart", onDragStart);
    };
  }, [enabled]);

  return null;
}

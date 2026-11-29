"use client";

import { useEffect } from "react";

/**
 * Prevents native browser link, image, and icon ghost-dragging (including in Firefox,
 * which ignores -webkit-user-drag) while preserving inputs and explicit draggables.
 */
export function DragGuard() {
  useEffect(() => {
    const handleDragStart = (event: DragEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest('input, textarea, select, [contenteditable="true"], [draggable="true"]')) {
        return;
      }
      if (target.closest("a, img, svg, button")) {
        event.preventDefault();
      }
    };

    document.addEventListener("dragstart", handleDragStart);
    return () => document.removeEventListener("dragstart", handleDragStart);
  }, []);

  return null;
}

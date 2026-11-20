"use client";
import { useEffect } from "react";
import { FALLBACKS } from "@/lib/photos";

/** If any remote product photo fails (offline, blocked), swap in its illustration. */
export function PhotoFallback() {
  useEffect(() => {
    const onError = (e: Event) => {
      const img = e.target as HTMLImageElement;
      if (img?.tagName !== "IMG" || img.dataset.fellBack) return;
      const fb = FALLBACKS[img.getAttribute("src") ?? ""];
      if (fb) {
        img.dataset.fellBack = "1";
        img.src = fb;
      }
    };
    window.addEventListener("error", onError, true);
    // catch images that already failed before hydration
    document.querySelectorAll("img").forEach((img) => {
      if (img.complete && img.naturalWidth === 0) img.dispatchEvent(new Event("error"));
    });
    return () => window.removeEventListener("error", onError, true);
  }, []);
  return null;
}

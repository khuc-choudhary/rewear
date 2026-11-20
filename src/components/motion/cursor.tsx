"use client";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useState } from "react";

/** Blob cursor that grows over cards ([data-cursor="view"]) and links/buttons. */
export function CustomCursor() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.4 });
  const [mode, setMode] = useState<"default" | "link" | "view" | "drag">("default");
  const [enabled, setEnabled] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;
    setEnabled(true);
    document.documentElement.classList.add("has-custom-cursor");
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const t = e.target as HTMLElement;
      const c = t.closest<HTMLElement>("[data-cursor]");
      if (c) setMode((c.dataset.cursor as typeof mode) ?? "view");
      else if (t.closest("a,button,[role=button],input,select,textarea,label")) setMode("link");
      else setMode("default");
    };
    const leave = () => setHidden(true);
    const enter = () => setHidden(false);
    window.addEventListener("pointermove", move);
    document.addEventListener("mouseleave", leave);
    document.addEventListener("mouseenter", enter);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("mouseleave", leave);
      document.removeEventListener("mouseenter", enter);
      document.documentElement.classList.remove("has-custom-cursor");
    };
  }, [x, y]);

  if (!enabled) return null;
  const size = mode === "view" || mode === "drag" ? 88 : mode === "link" ? 44 : 14;
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[100] flex items-center justify-center rounded-full text-[11px] font-semibold uppercase tracking-widest text-forest-950"
      style={{ x: sx, y: sy, translateX: "-50%", translateY: "-50%", mixBlendMode: mode === "link" ? "difference" : "normal" }}
      animate={{
        width: size,
        height: size,
        opacity: hidden ? 0 : 1,
        backgroundColor: mode === "link" ? "#F5F0E8" : mode === "default" ? "#D9734E" : "#F2D58A",
      }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
    >
      {mode === "view" && "View"}
      {mode === "drag" && "Drag"}
    </motion.div>
  );
}

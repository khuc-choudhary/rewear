"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Heart } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { toggleWishlist } from "@/lib/api";
import { useDemo } from "@/lib/store";
import { cn } from "@/lib/utils";

const PARTICLES = Array.from({ length: 10 }, (_, i) => {
  const a = (i / 10) * Math.PI * 2;
  return { x: Math.cos(a) * 26, y: Math.sin(a) * 26, c: ["#D9734E", "#F2D58A", "#A8B89A"][i % 3] };
});

export function HeartButton({ itemId, className, label }: { itemId: string; className?: string; label?: string }) {
  const wishlist = useDemo((s) => s.wishlist);
  const [burst, setBurst] = useState(0);
  const on = wishlist.includes(itemId);

  return (
    <button
      type="button"
      onClick={async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const next = !on;
        if (next) setBurst((b) => b + 1);
        try {
          await toggleWishlist(itemId, next);
          toast(next ? "Saved to your wishlist" : "Removed from wishlist");
        } catch (err) {
          toast.error((err as Error).message);
        }
      }}
      aria-pressed={on}
      aria-label={on ? "Remove from wishlist" : "Add to wishlist"}
      className={cn("relative grid h-10 w-10 place-items-center rounded-full bg-cream/90 text-forest backdrop-blur transition hover:scale-110 dark:bg-forest-900/80 dark:text-cream", className)}
    >
      <motion.span key={`h${burst}`} initial={burst ? { scale: 0.4 } : false} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 12 }}>
        <Heart className={cn("h-[18px] w-[18px] transition-colors", on && "fill-terracotta text-terracotta")} />
      </motion.span>
      <AnimatePresence>
        {burst > 0 && on && (
          <motion.span key={burst} className="pointer-events-none absolute inset-0" initial="a" animate="b" exit={{ opacity: 0 }}>
            <motion.span className="absolute inset-0 rounded-full border-2 border-terracotta" variants={{ a: { scale: 0.6, opacity: 1 }, b: { scale: 1.9, opacity: 0, transition: { duration: 0.5 } } }} />
            {PARTICLES.map((p, i) => (
              <motion.span
                key={i}
                className="absolute left-1/2 top-1/2 h-1.5 w-1.5 rounded-full"
                style={{ background: p.c }}
                variants={{ a: { x: 0, y: 0, opacity: 1, scale: 1 }, b: { x: p.x, y: p.y, opacity: 0, scale: 0.4, transition: { duration: 0.6, ease: "easeOut" } } }}
              />
            ))}
          </motion.span>
        )}
      </AnimatePresence>
      {label && <span className="sr-only">{label}</span>}
    </button>
  );
}

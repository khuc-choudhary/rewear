"use client";
import Link from "next/link";
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "framer-motion";
import { MapPin } from "lucide-react";
import { useRef } from "react";
import type { Item } from "@/lib/types";
import { cn, inr } from "@/lib/utils";
import { ConditionBadge, ModeChip } from "./badges";
import { HeartButton } from "./heart-button";

export function PriceTag({ item, className }: { item: Item; className?: string }) {
  if (item.mode === "donate") return <span className={cn("font-semibold text-forest-500 dark:text-sage", className)}>Free</span>;
  if (item.mode === "swap") return <span className={cn("font-semibold text-[#8A6A1C] dark:text-butter", className)}>Swap only</span>;
  return (
    <span className={cn("font-semibold", className)}>
      {inr(item.price ?? 0)}
      {item.originalPrice && <s className="ml-1.5 text-xs font-normal text-muted-foreground">{inr(item.originalPrice)}</s>}
    </span>
  );
}

/** Product card: 3D tilt, swaps to 2nd photo on hover, wishlist heart burst. */
export function ItemCard({ item, className, priority }: { item: Item; className?: string; priority?: boolean }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [7, -7]), { stiffness: 200, damping: 20 });
  const ry = useSpring(useTransform(mx, [0, 1], [-7, 7]), { stiffness: 200, damping: 20 });
  const glareX = useTransform(mx, [0, 1], ["0%", "100%"]);
  const glareY = useTransform(my, [0, 1], ["0%", "100%"]);
  const glare = useMotionTemplate`radial-gradient(circle at ${glareX} ${glareY}, rgba(255,255,255,.35), transparent 55%)`;

  return (
    <motion.div style={{ perspective: 900 }} className={cn("group", className)}>
      <motion.div style={{ rotateX: rx, rotateY: ry }} className="preserve-3d will-change-transform">
        <Link
          ref={ref}
          href={`/item/${item.id}`}
          data-cursor="view"
          onPointerMove={(e) => {
            if (e.pointerType !== "mouse") return;
            const r = ref.current!.getBoundingClientRect();
            mx.set((e.clientX - r.left) / r.width);
            my.set((e.clientY - r.top) / r.height);
          }}
          onPointerLeave={() => {
            mx.set(0.5);
            my.set(0.5);
          }}
          className="block overflow-hidden rounded-3xl bg-card shadow-[0_1px_0_rgba(31,61,43,.06)] ring-1 ring-forest/5 transition-shadow duration-500 hover:shadow-[0_30px_60px_-25px_rgba(31,61,43,.45)] dark:ring-cream/10"
        >
          <div className="relative overflow-hidden" style={{ aspectRatio: item.aspect || 0.8 }}>
            <img src={item.images[0]} alt={`${item.title}, ${item.condition.toLowerCase()} ${item.category} by ${item.brand}`} loading={priority ? "eager" : "lazy"} className="absolute inset-0 h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105 group-hover:opacity-0" />
            {item.images[1] && <img src={item.images[1]} alt="" aria-hidden loading="lazy" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-0 transition duration-700 ease-out group-hover:scale-100 group-hover:opacity-100" />}
            <motion.div aria-hidden className="pointer-events-none absolute inset-0 opacity-0 transition-opacity group-hover:opacity-100" style={{ background: glare }} />
            <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
              <ModeChip mode={item.mode} />
              <ConditionBadge condition={item.condition} />
            </div>
            <HeartButton itemId={item.id} className="absolute right-3 top-3" />
          </div>
          <div className="space-y-1.5 p-4">
            <div className="flex items-start justify-between gap-3">
              <h3 className="line-clamp-2 text-[15px] font-medium leading-snug">{item.title}</h3>
            </div>
            <p className="text-xs text-muted-foreground">
              {item.brand} · Size {item.size}
            </p>
            <div className="flex items-center justify-between pt-1">
              <PriceTag item={item} />
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="h-3 w-3" aria-hidden /> {item.city}
              </span>
            </div>
          </div>
        </Link>
      </motion.div>
    </motion.div>
  );
}

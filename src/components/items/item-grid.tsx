"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import type { Item } from "@/lib/types";
import { ItemCard } from "./item-card";

const H = [0.75, 0.9, 0.8, 0.72, 0.86, 0.78];

export function ItemGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="masonry columns-2 md:columns-3 xl:columns-4" aria-busy aria-label="Loading items">
      {Array.from({ length: count }).map((_, i) => (
        <div key={`s${i}`} className="space-y-3">
          <div style={{ aspectRatio: H[i % H.length] }} className="relative">
            <Skeleton className="absolute inset-0" />
          </div>
          <Skeleton className="h-4 w-3/4 rounded-full" />
          <Skeleton className="h-3 w-1/2 rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function ItemGrid({ items }: { items: Item[] }) {
  return (
    <div className="masonry columns-2 md:columns-3 xl:columns-4">
      <AnimatePresence mode="popLayout">
        {items.map((item, i) => (
          <motion.div
            key={item.id}
            layout
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.55, delay: Math.min(i * 0.04, 0.4), ease: [0.22, 1, 0.36, 1] }}
          >
            <ItemCard item={item} priority={i < 4} />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

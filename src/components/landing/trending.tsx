"use client";
import Link from "next/link";
import { useRef } from "react";
import { ArrowLeft, ArrowRight, Flame } from "lucide-react";
import { MaskText } from "@/components/motion/reveal";
import { ItemCard } from "@/components/items/item-card";
import { Button } from "@/components/ui/button";
import { TRENDING } from "@/lib/mock";

export function Trending() {
  const track = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => track.current?.scrollBy({ left: dir * track.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <section className="py-24 md:py-32" aria-labelledby="trending-title">
      <div className="container mb-10 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[.25em] text-terracotta-700 dark:text-terracotta-300">
            <Flame className="h-4 w-4" aria-hidden /> Trending this week
          </p>
          <MaskText text="Loved by many, *owned* by one" className="font-display max-w-2xl text-5xl text-balance md:text-6xl" />
          <h2 id="trending-title" className="sr-only">Trending items</h2>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="icon" onClick={() => scroll(-1)} aria-label="Previous items">
            <ArrowLeft />
          </Button>
          <Button variant="outline" size="icon" onClick={() => scroll(1)} aria-label="Next items">
            <ArrowRight />
          </Button>
          <Button asChild className="ml-2 hidden sm:inline-flex">
            <Link href="/explore">View all</Link>
          </Button>
        </div>
      </div>
      <div ref={track} className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-5 pb-10 pt-2 md:px-[max(2rem,calc((100vw-1360px)/2+2rem))]" tabIndex={0} aria-label="Trending items, scroll horizontally">
        {TRENDING.map((item) => (
          <div key={item.id} className="w-[72vw] shrink-0 snap-start sm:w-[300px]">
            <ItemCard item={{ ...item, aspect: 0.8 }} />
          </div>
        ))}
      </div>
    </section>
  );
}

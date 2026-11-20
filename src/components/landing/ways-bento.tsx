"use client";
import { photoOf } from "@/lib/photos";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Coins, Leaf } from "lucide-react";
import { MaskText } from "@/components/motion/reveal";
import { Squiggle, Star } from "@/components/layout/doodles";
import { MODE_ICON } from "@/components/items/badges";
import { MODES } from "@/lib/constants";
import type { Mode } from "@/lib/types";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

const CARDS: { mode: Mode; img: string[]; className: string; tone: string; stat: string }[] = [
  { mode: "resell", img: [photoOf("i02"), photoOf("i16")], className: "md:col-span-4 md:row-span-2", tone: "bg-terracotta text-forest-950", stat: "Avg. ₹1,240 earned per listing" },
  { mode: "swap", img: [photoOf("i08")], className: "md:col-span-2 md:row-span-2", tone: "bg-butter text-forest-900", stat: "2,300+ matches this month" },
  { mode: "donate", img: [photoOf("i10")], className: "md:col-span-3", tone: "bg-sage text-forest-900", stat: "42 partner NGOs" },
];

export function WaysBento() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-bento-img]").forEach((el, i) => {
        gsap.fromTo(el, { scale: 0.6, rotate: i % 2 ? 14 : -14, y: 80 }, { scale: 1, rotate: i % 2 ? 4 : -4, y: 0, ease: "none", scrollTrigger: { trigger: el, start: "top 95%", end: "top 45%", scrub: 1 } });
      });
      gsap.from("[data-bento-card]", { y: 80, opacity: 0, stagger: 0.12, duration: 1, ease: "power3.out", scrollTrigger: { trigger: root.current, start: "top 70%" } });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="container py-24 md:py-36" aria-labelledby="ways-title">
      <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="mb-4 text-xs font-semibold uppercase tracking-[.25em] text-terracotta-700 dark:text-terracotta-300">One closet, three paths</p>
          <MaskText text="3 ways to give clothes a *2nd* life" className="font-display max-w-3xl text-5xl text-balance md:text-7xl" />
          <h2 id="ways-title" className="sr-only">3 ways to give clothes a second life</h2>
        </div>
        <p className="max-w-sm text-muted-foreground">Pick a path for every piece. Each one has its own colour, so you always know where you are.</p>
      </div>

      <div className="grid auto-rows-[minmax(220px,auto)] gap-4 md:grid-cols-6 md:gap-5">
        {CARDS.map((c) => {
          const Icon = MODE_ICON[c.mode];
          return (
            <Link key={c.mode} href={c.mode === "swap" ? "/swap" : c.mode === "donate" ? "/donate" : "/explore?mode=resell"} data-bento-card data-cursor="view" className={cn("group relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-4xl p-7 md:p-9", c.tone, c.className)}>
              <div className="relative z-10 flex items-start justify-between">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-forest-950/10">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <ArrowUpRight className="h-7 w-7 transition-transform duration-500 group-hover:rotate-45" aria-hidden />
              </div>
              <div className="relative z-10 max-w-[60%]">
                <h3 className="font-display text-5xl md:text-6xl">{MODES[c.mode].label}</h3>
                <p className="mt-3 text-[15px] leading-relaxed opacity-85">{MODES[c.mode].blurb}</p>
                <p className="mt-5 inline-block rounded-full bg-forest-950/10 px-3 py-1.5 text-xs font-semibold">{c.stat}</p>
              </div>
              <div className="pointer-events-none absolute -bottom-6 right-4 flex gap-3 md:right-8">
                {c.img.map((src, k) => (
                  <img key={src} data-bento-img src={src} alt="" aria-hidden className={cn("w-32 rounded-3xl shadow-2xl ring-4 ring-cream/40 transition-transform duration-700 group-hover:-translate-y-3 md:w-44", k === 1 && "mt-10 hidden lg:block")} />
                ))}
              </div>
            </Link>
          );
        })}

        <div data-bento-card className="relative flex flex-col justify-between overflow-hidden rounded-4xl bg-forest p-7 text-cream md:col-span-3 md:p-9">
          <Coins className="h-8 w-8 text-butter" aria-hidden />
          <div>
            <h3 className="font-display text-4xl md:text-5xl">
              Earn <span className="italic text-butter">ReCoins</span>
            </h3>
            <p className="mt-2 max-w-sm text-cream/75">+50 for every donation, +30 for every swap. Spend them on free pickups, delivery and featured listings.</p>
          </div>
          <Squiggle className="absolute -right-6 top-8 w-48 text-terracotta" />
          <Star className="absolute bottom-8 right-10 h-10 w-10 animate-spin-slow text-butter" />
          <Leaf className="absolute -bottom-8 right-28 h-32 w-32 rotate-12 text-cream/5" aria-hidden />
        </div>
      </div>
    </section>
  );
}

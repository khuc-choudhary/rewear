"use client";
import Link from "next/link";
import { ArrowRight, Quote } from "lucide-react";
import { MaskText, FadeUp } from "@/components/motion/reveal";
import { Magnetic } from "@/components/motion/magnetic";
import { Arrow, Sparkle, Squiggle, Star } from "@/components/layout/doodles";
import { ModeChip } from "@/components/items/badges";
import { Button } from "@/components/ui/button";
import { TESTIMONIALS } from "@/lib/mock";
import { cn, initials } from "@/lib/utils";

const TONES = ["bg-card", "bg-butter-100 dark:bg-forest-900", "bg-sage-100 dark:bg-forest-900", "bg-terracotta-100 dark:bg-forest-900", "bg-card"];

export function Testimonials() {
  return (
    <section className="container py-24 md:py-36" aria-labelledby="love-title">
      <div className="mb-14 text-center">
        <Squiggle className="mx-auto mb-6 w-28 text-terracotta" />
        <MaskText text="Notes from the *community*" className="font-display text-5xl md:text-7xl" />
        <h2 id="love-title" className="sr-only">Testimonials</h2>
      </div>
      <div className="masonry columns-1 md:columns-2 lg:columns-3">
        {TESTIMONIALS.map((t, i) => (
          <FadeUp key={t.name} delay={i * 0.06}>
            <figure className={cn("relative rounded-4xl p-8 ring-1 ring-forest/5 dark:ring-cream/10", TONES[i])}>
              <Quote className="h-8 w-8 text-terracotta" aria-hidden />
              <blockquote className="mt-4 font-display text-2xl leading-snug md:text-[28px]">“{t.quote}”</blockquote>
              <figcaption className="mt-6 flex items-center justify-between gap-3">
                <span className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-forest text-xs font-semibold text-cream">{initials(t.name)}</span>
                  <span>
                    <span className="block text-sm font-semibold">{t.name}</span>
                    <span className="block text-xs text-muted-foreground">{t.city}</span>
                  </span>
                </span>
                <ModeChip mode={t.mode} />
              </figcaption>
            </figure>
          </FadeUp>
        ))}
      </div>
    </section>
  );
}

export function FinalCTA() {
  return (
    <section className="container" aria-labelledby="cta-title">
      <div className="relative overflow-hidden rounded-[2.5rem] bg-terracotta px-6 py-20 text-forest-950 md:px-16 md:py-28">
        <div aria-hidden className="absolute -right-20 -top-24 h-80 w-80 animate-blob bg-butter/70" />
        <div aria-hidden className="absolute -bottom-44 -left-24 h-72 w-72 animate-blob bg-sage/60 [animation-delay:-6s]" />
        <div className="relative z-10 flex flex-col items-start gap-10 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 id="cta-title" className="font-display max-w-3xl text-5xl text-balance md:text-8xl">
              Your closet has stories. <span className="italic">Pass them on.</span>
            </h2>
            <p className="mt-6 max-w-md text-lg opacity-85">List your first piece in under two minutes and get 200 ReCoins as a welcome gift.</p>
          </div>
          <div className="relative">
            <Arrow className="absolute -left-28 -top-16 hidden h-20 w-28 text-forest-950 md:block" />
            <Magnetic strength={0.5}>
              <Button asChild size="lg" className="h-20 px-10 text-lg">
                <Link href="/login">
                  Join ReWear free <ArrowRight />
                </Link>
              </Button>
            </Magnetic>
          </div>
        </div>
        <Star className="absolute left-[46%] top-10 h-8 w-8 animate-spin-slow" />
        <Sparkle className="absolute bottom-10 right-[40%] h-8 w-8" />
      </div>
    </section>
  );
}

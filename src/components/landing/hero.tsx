"use client";
import Link from "next/link";
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { useEffect } from "react";
import { MaskText } from "@/components/motion/reveal";
import { Magnetic } from "@/components/motion/magnetic";
import { Marquee } from "@/components/motion/marquee";
import { Arrow, Circle, Sparkle, Star } from "@/components/layout/doodles";
import { Button } from "@/components/ui/button";
import { ModeChip } from "@/components/items/badges";
import { itemById } from "@/lib/mock";
import { cn, inr } from "@/lib/utils";

const FLOATERS = [
  { id: "i01", className: "left-[2%] top-[18%] w-40 md:w-52 -rotate-6", depth: 30 },
  { id: "i06", className: "right-[3%] top-[12%] w-44 md:w-60 rotate-6", depth: 50 },
  { id: "i03", className: "left-[8%] bottom-[6%] w-36 md:w-44 rotate-3 hidden sm:block", depth: 60 },
  { id: "i21", className: "right-[10%] bottom-[2%] w-36 md:w-48 -rotate-3 hidden sm:block", depth: 40 },
];

function Floater({ id, className, depth, mx, my, i }: { id: string; className: string; depth: number; mx: MotionValue<number>; my: MotionValue<number>; i: number }) {
  const item = itemById(id)!;
  const x = useTransform(mx, (v) => v * depth);
  const y = useTransform(my, (v) => v * depth);
  return (
    <motion.div className={cn("absolute z-0 hidden md:block", className)} style={{ x, y }} initial={{ opacity: 0, scale: 0.7, y: 60 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 1.1, delay: 0.6 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}>
      <Link href={`/item/${item.id}`} data-cursor="view" className="block animate-float overflow-hidden rounded-3xl bg-card p-2 shadow-[0_30px_60px_-20px_rgba(31,61,43,.35)] ring-1 ring-forest/5" style={{ animationDelay: `${i * 0.8}s` }}>
        <img src={item.images[0]} alt={item.title} className="aspect-[4/5] w-full rounded-2xl object-cover" />
        <div className="flex items-center justify-between gap-2 px-1.5 pb-1 pt-2">
          <ModeChip mode={item.mode} className="!px-2 !py-0.5 text-[10px]" />
          <span className="text-xs font-semibold">{item.mode === "resell" ? inr(item.price!) : item.mode === "swap" ? "Swap" : "Free"}</span>
        </div>
      </Link>
    </motion.div>
  );
}

export function Hero() {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const mx = useSpring(rawX, { stiffness: 60, damping: 20 });
  const my = useSpring(rawY, { stiffness: 60, damping: 20 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      rawX.set(e.clientX / window.innerWidth - 0.5);
      rawY.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [rawX, rawY]);

  return (
    <section className="relative overflow-hidden pt-28 md:pt-32" aria-labelledby="hero-title">
      {/* organic blobs */}
      <div aria-hidden className="absolute -left-40 top-10 h-[480px] w-[480px] animate-blob bg-butter/50 blur-2xl dark:bg-butter/10" />
      <div aria-hidden className="absolute -right-32 top-40 h-[420px] w-[420px] animate-blob bg-sage/50 blur-2xl [animation-delay:-5s] dark:bg-sage/10" />

      <div className="container relative min-h-[78vh] md:min-h-[86vh]">
        {FLOATERS.map((f, i) => (
          <Floater key={f.id} {...f} mx={mx} my={my} i={i} />
        ))}

        <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center pt-10 text-center md:pt-20">
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mb-6 inline-flex items-center gap-2 rounded-full border border-forest/15 bg-card/70 px-4 py-2 text-sm backdrop-blur dark:border-cream/15">
            <Sparkles className="h-4 w-4 text-terracotta" aria-hidden /> 86,450 pieces rehomed across India
          </motion.p>

          <h1 id="hero-title" className="sr-only">Give your clothes a second life</h1>
          <MaskText as="p" inView={false} delay={0.25} text="Give your clothes a" className="font-display text-[12.5vw] sm:text-7xl md:text-8xl lg:text-[8.5rem]" />
          <p className="font-display flex items-baseline justify-center gap-[0.25em] text-[12.5vw] sm:text-7xl md:text-8xl lg:text-[8.5rem]" aria-hidden>
            <span className="relative inline-block">
              <MaskText as="span" inView={false} delay={0.45} text="*second*" className="relative z-10 inline-block" />
              <motion.span initial={{ opacity: 0, scale: 0.7, rotate: -8 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ delay: 1.2, duration: 0.9, ease: [0.22, 1, 0.36, 1] }} className="pointer-events-none absolute -inset-x-[12%] -inset-y-[6%] text-terracotta">
                <Circle className="h-full w-full" />
              </motion.span>
            </span>
            <MaskText as="span" inView={false} delay={0.55} text="life." className="inline-block" />
          </p>

          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 0.8 }} className="mt-8 max-w-xl text-balance text-lg text-muted-foreground">
            Resell what you’ve outgrown, swap what you’re bored of, donate what someone else needs. Kurtis to cargo pants, all one closet away.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.05, duration: 0.8 }} className="relative mt-10 flex flex-wrap items-center justify-center gap-3">
            <Magnetic>
              <Button asChild size="lg">
                <Link href="/explore">
                  Start exploring <ArrowRight />
                </Link>
              </Button>
            </Magnetic>
            <Magnetic>
              <Button asChild size="lg" variant="outline">
                <Link href="/list">List your first item</Link>
              </Button>
            </Magnetic>
            <Arrow className="absolute -right-28 -top-12 hidden h-20 w-28 -scale-x-100 rotate-[200deg] text-forest/60 lg:block dark:text-cream/60" />
            <span className="absolute -right-48 -top-20 hidden rotate-6 font-display text-2xl italic text-terracotta-700 lg:block dark:text-terracotta-300">earn ReCoins!</span>
          </motion.div>
        </div>

        <Star className="absolute left-[30%] top-[14%] hidden h-6 w-6 animate-spin-slow text-terracotta md:block" />
        <Sparkle className="absolute right-[30%] top-[8%] hidden h-8 w-8 text-sage-700 md:block" />
        <Star className="absolute bottom-[34%] left-[24%] hidden h-4 w-4 text-butter-700 md:block" />
      </div>

      <div className="relative z-10 -rotate-2 bg-terracotta text-forest-950 shadow-[0_20px_40px_-20px_rgba(31,61,43,.4)]">
        <Marquee words={["Resell", "Swap", "Donate", "Rewear"]} />
      </div>
      <div aria-hidden className="relative -mt-3 rotate-[1.5deg] bg-forest text-cream">
        <Marquee reverse words={["Kurtis", "Sarees", "Denim", "Lehengas", "Jackets"]} className="py-3 [&_span.font-display]:text-3xl md:[&_span.font-display]:text-4xl [&_svg]:h-5 [&_svg]:w-5" />
      </div>
    </section>
  );
}

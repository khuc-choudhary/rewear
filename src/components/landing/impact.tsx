"use client";
import { photoOf } from "@/lib/photos";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CloudOff, Droplets, Shirt } from "lucide-react";
import { CountUp } from "@/components/motion/count-up";
import { Star } from "@/components/layout/doodles";
import { PLATFORM_IMPACT } from "@/lib/mock";

gsap.registerPlugin(ScrollTrigger);

const IMAGES = [photoOf("i13"), photoOf("i05"), photoOf("i19"), photoOf("i23")];

export function Impact() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-impact-img]").forEach((el, i) => {
        gsap.fromTo(
          el,
          { scale: 0.3, rotate: (i % 2 ? 1 : -1) * 40, opacity: 0 },
          { scale: 1, rotate: (i % 2 ? 1 : -1) * 8, opacity: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top 85%", end: "center center", scrub: 1 } }
        );
      });
    }, root);
    return () => ctx.revert();
  }, []);

  const stats = [
    { icon: Droplets, value: PLATFORM_IMPACT.water / 1_000_000, decimals: 1, suffix: "M L", label: "Water saved", note: "≈ 19 Olympic pools" },
    { icon: CloudOff, value: PLATFORM_IMPACT.co2 / 1000, decimals: 0, suffix: " t", label: "CO₂ avoided", note: "≈ 47,000 car trips Ahd → Mumbai" },
    { icon: Shirt, value: PLATFORM_IMPACT.items, decimals: 0, suffix: "", label: "Items rehomed", note: "and counting, every 4 minutes" },
  ];

  return (
    <section ref={root} className="container py-12" aria-labelledby="impact-title">
      <div className="relative overflow-hidden rounded-[2.5rem] bg-forest px-6 py-20 text-cream md:px-16 md:py-28">
        {IMAGES.map((src, i) => (
          <img
            key={src}
            data-impact-img
            src={src}
            alt=""
            aria-hidden
            className={["absolute -left-6 top-10 w-32 md:w-44", "absolute -right-4 top-16 w-28 md:w-40", "absolute bottom-6 left-[12%] hidden w-28 md:block", "absolute -bottom-6 right-[10%] w-32 md:w-40"][i] + " rounded-3xl shadow-2xl ring-4 ring-cream/10"}
          />
        ))}
        <div className="relative z-10 mx-auto max-w-4xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[.25em] text-butter">Our collective eco-impact</p>
          <h2 id="impact-title" className="font-display text-5xl text-balance md:text-7xl">
            Small closets, <span className="italic text-butter">big</span> difference.
          </h2>
          <dl className="mt-16 grid gap-10 md:grid-cols-3">
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col items-center">
                <s.icon className="mb-4 h-7 w-7 text-sage" aria-hidden />
                <dd className="font-display text-6xl md:text-7xl">
                  <CountUp to={s.value} decimals={s.decimals} suffix={s.suffix} />
                </dd>
                <dt className="mt-2 font-medium">{s.label}</dt>
                <p className="mt-1 text-sm text-cream/60">{s.note}</p>
              </div>
            ))}
          </dl>
        </div>
        <Star className="absolute right-[30%] top-10 h-6 w-6 animate-spin-slow text-terracotta" />
      </div>
    </section>
  );
}

"use client";
import { photoOf } from "@/lib/photos";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Camera, Handshake, Sparkles } from "lucide-react";
import { Star } from "@/components/layout/doodles";

gsap.registerPlugin(ScrollTrigger);

const STEPS = [
  { icon: Camera, title: "Snap it", body: "Upload 2–5 photos. Our AI reads the brand and condition and suggests a fair price in seconds.", color: "bg-terracotta", img: photoOf("i04") },
  { icon: Sparkles, title: "Pick a path", body: "Resell for cash, swap for something new-to-you, or donate it to a neighbour or NGO.", color: "bg-butter", img: photoOf("i12") },
  { icon: Handshake, title: "Pass it on", body: "Chat in real time, meet up or book a pickup, and watch your eco-impact meter grow.", color: "bg-sage", img: photoOf("i11") },
];

export function HowItWorks() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: "top top", end: "+=180%", pin: true, scrub: 0.8 },
      });
      tl.fromTo("[data-progress]", { scaleX: 0 }, { scaleX: 1, ease: "none", duration: 3 }, 0);
      STEPS.forEach((_, i) => {
        tl.fromTo(`[data-step="${i}"]`, { y: 120, opacity: 0, rotate: i % 2 ? 4 : -4 }, { y: 0, opacity: 1, rotate: 0, duration: 0.8, ease: "power2.out" }, i * 0.9);
        tl.fromTo(`[data-step-img="${i}"]`, { scale: 0.4, rotate: -20 }, { scale: 1, rotate: i % 2 ? 6 : -6, duration: 0.8 }, i * 0.9 + 0.1);
      });
    });
    mm.add("(max-width: 767px)", () => {
      gsap.utils.toArray<HTMLElement>("[data-step]").forEach((el) => {
        gsap.from(el, { y: 60, opacity: 0, duration: 0.8, scrollTrigger: { trigger: el, start: "top 85%" } });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className="relative flex min-h-screen items-center overflow-hidden bg-cream-200/60 py-24 dark:bg-forest-900/40" aria-labelledby="how-title">
      <div className="container">
        <div className="mb-14 flex flex-wrap items-end justify-between gap-4">
          <h2 id="how-title" className="font-display text-5xl md:text-7xl">
            How it <span className="italic">works</span>
          </h2>
          <p className="max-w-xs text-muted-foreground">Three steps. About two minutes. Zero landfill.</p>
        </div>
        <div className="relative mb-10 hidden h-1 overflow-hidden rounded-full bg-forest/10 md:block dark:bg-cream/10">
          <div data-progress className="absolute inset-0 origin-left rounded-full bg-terracotta" />
        </div>
        <ol className="grid gap-5 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} data-step={i} className="relative overflow-hidden rounded-4xl bg-card p-8 shadow-sm ring-1 ring-forest/5 dark:ring-cream/10">
              <div className="flex items-center justify-between">
                <span className={`grid h-14 w-14 place-items-center rounded-2xl ${s.color} text-forest-900`}>
                  <s.icon className="h-6 w-6" aria-hidden />
                </span>
                <span className="font-display text-7xl text-forest/15 dark:text-cream/15">0{i + 1}</span>
              </div>
              <h3 className="mt-10 font-display text-4xl">{s.title}</h3>
              <p className="mt-3 max-w-[85%] text-muted-foreground">{s.body}</p>
              <img data-step-img={i} src={s.img} alt="" aria-hidden className="ml-auto mt-6 w-28 rounded-2xl shadow-lg" />
              {i === 1 && <Star className="absolute right-8 top-28 h-6 w-6 text-terracotta" />}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

import { cn } from "@/lib/utils";

type P = { className?: string };

export const Star = ({ className }: P) => (
  <svg viewBox="0 0 40 40" className={className} aria-hidden fill="currentColor">
    <path d="M20 0c1.6 9.4 4.6 15.4 20 20-15.4 4.6-18.4 10.6-20 20-1.6-9.4-4.6-15.4-20-20C15.4 15.4 18.4 9.4 20 0Z" />
  </svg>
);

export const Squiggle = ({ className }: P) => (
  <svg viewBox="0 0 200 24" className={className} aria-hidden fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round">
    <path d="M2 14c12-12 22-12 32 0s22 12 32 0 22-12 32 0 22 12 32 0 22-12 32 0 22 12 32 0" />
  </svg>
);

export const Arrow = ({ className }: P) => (
  <svg viewBox="0 0 120 90" className={className} aria-hidden fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 10c30-6 64 6 76 30 7 14 4 30-6 38" />
    <path d="M62 70l14 9 4-17" />
  </svg>
);

export const Circle = ({ className }: P) => (
  <svg viewBox="0 0 220 90" className={className} aria-hidden fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
    <path d="M150 8C90-2 10 14 6 44c-4 34 98 46 162 34 46-9 56-40 22-58-25-13-70-16-112-10" />
  </svg>
);

export const Sparkle = ({ className }: P) => (
  <svg viewBox="0 0 40 40" className={className} aria-hidden fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
    <path d="M20 4v10M20 26v10M4 20h10M26 20h10M9 9l5 5M26 26l5 5M31 9l-5 5M14 26l-5 5" />
  </svg>
);

export const Blob = ({ className }: P) => <div aria-hidden className={cn("absolute animate-blob rounded-full blur-0", className)} />;

export function Logo({ className }: P) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-display text-[28px] leading-none", className)}>
      <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden>
        <circle cx="16" cy="16" r="16" className="fill-terracotta" />
        <path d="M16 7.5c-2 0-3 1.3-3 2.6 0 1.4 1.4 2 3 3.2L6.5 20.5c-.9.7-.4 2 .7 2h17.6c1.1 0 1.6-1.3.7-2L16 13.3" fill="none" stroke="#1F3D2B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span>
        Re<span className="italic">Wear</span>
      </span>
    </span>
  );
}

/** Friendly empty-state illustration: an empty hanger with a sparkle. */
export function EmptyHanger({ className }: P) {
  return (
    <svg viewBox="0 0 220 160" className={className} aria-hidden fill="none">
      <ellipse cx="110" cy="142" rx="70" ry="8" className="fill-forest/10 dark:fill-cream/10" />
      <circle cx="110" cy="76" r="62" className="fill-butter/60" />
      <path d="M110 46V34c0-7 5-11 11-11s11 5 10 12" className="stroke-forest dark:stroke-cream" strokeWidth="4" strokeLinecap="round" />
      <path d="M110 46 52 92c-4 3-2 9 3 9h110c5 0 7-6 3-9l-58-46" className="stroke-forest dark:stroke-cream" strokeWidth="4" strokeLinejoin="round" />
      <path d="M170 30v14M163 37h14" className="stroke-terracotta" strokeWidth="4" strokeLinecap="round" />
      <path d="M44 48v10M39 53h10" className="stroke-sage-700" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

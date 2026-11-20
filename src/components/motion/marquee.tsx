import { cn } from "@/lib/utils";
import { Star } from "@/components/layout/doodles";

export function Marquee({ words, className, reverse }: { words: string[]; className?: string; reverse?: boolean }) {
  const row = (
    <div className="flex shrink-0 items-center gap-8 pr-8">
      {Array.from({ length: 4 }).flatMap((_, k) =>
        words.map((w, i) => (
          <span key={`${k}-${i}`} className="flex items-center gap-8">
            <span className={cn("font-display text-5xl md:text-7xl", i % 2 === 1 && "italic")}>{w}</span>
            <Star className="h-8 w-8 shrink-0 md:h-10 md:w-10" />
          </span>
        ))
      )}
    </div>
  );
  return (
    <div className={cn("group relative flex overflow-hidden py-6", className)} aria-label={words.join(", ")} role="marquee">
      <div className={cn("flex w-max animate-marquee group-hover:[animation-play-state:paused]", reverse && "[animation-direction:reverse]")} aria-hidden>
        {row}
        {row}
      </div>
    </div>
  );
}

import { MaskText } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

export function PageHeader({ eyebrow, title, sub, className, children }: { eyebrow: string; title: string; sub?: string; className?: string; children?: React.ReactNode }) {
  return (
    <header className={cn("container pb-8 pt-32 md:pt-40", className)}>
      <p className="mb-4 text-xs font-semibold uppercase tracking-[.25em] text-terracotta-700 dark:text-terracotta-300">{eyebrow}</p>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <MaskText as="h1" text={title} inView={false} className="font-display max-w-4xl text-5xl text-balance md:text-7xl" />
          {sub && <p className="mt-4 max-w-xl text-muted-foreground">{sub}</p>}
        </div>
        {children}
      </div>
    </header>
  );
}

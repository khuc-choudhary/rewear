"use client";
import { motion, type Variants } from "framer-motion";
import { cn } from "@/lib/utils";

const container: Variants = { hidden: {}, show: (d: number = 0) => ({ transition: { staggerChildren: 0.08, delayChildren: d } }) };
const word: Variants = {
  hidden: { y: "110%", rotate: 4 },
  show: { y: "0%", rotate: 0, transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } },
};

/** Splits text into words that slide up from behind a mask. Use *word* to italicise. */
export function MaskText({ text, className, delay = 0, as: Tag = "h2", inView = true }: { text: string; className?: string; delay?: number; as?: "h1" | "h2" | "h3" | "p" | "span"; inView?: boolean }) {
  const MotionTag = motion[Tag];
  const words = text.split(" ");
  return (
    <MotionTag
      className={className}
      variants={container}
      custom={delay}
      initial="hidden"
      {...(inView ? { whileInView: "show", viewport: { once: true, amount: 0.4 } } : { animate: "show" })}
      aria-label={text.replace(/\*/g, "")}
    >
      {words.map((w, i) => {
        const italic = w.startsWith("*");
        const clean = w.replace(/\*/g, "");
        return (
          <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.12em] align-bottom">
            <motion.span variants={word} className={cn("inline-block", italic && "italic text-terracotta-700 dark:text-terracotta-300")}>
              {clean}
              {i < words.length - 1 && " "}
            </motion.span>
          </span>
        );
      })}
    </MotionTag>
  );
}

export function FadeUp({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

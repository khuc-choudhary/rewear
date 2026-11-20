"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { Coins, Menu, Plus, X } from "lucide-react";
import { Logo } from "./doodles";
import { ThemeToggle } from "./theme-toggle";
import { Magnetic } from "@/components/motion/magnetic";
import { Button } from "@/components/ui/button";
import { balance, useDemo } from "@/lib/store";
import { getCurrentUser } from "@/lib/api";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/explore", label: "Explore" },
  { href: "/swap", label: "Swap Zone" },
  { href: "/donate", label: "Donate Corner" },
  { href: "/dashboard", label: "Dashboard" },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();
  const txns = useDemo((s) => s.recoins);
  const [liveCoins, setLiveCoins] = useState<number | null>(null);
  useEffect(() => {
    if (isSupabaseConfigured) getCurrentUser().then((u) => setLiveCoins(u?.recoins ?? null));
  }, [pathname]);
  const coins = isSupabaseConfigured ? liveCoins : balance(txns);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > prev && y > 240 && !open);
    setScrolled(y > 24);
  });
  useEffect(() => setOpen(false), [pathname]);

  return (
    <>
      <a href="#main" className="sr-only z-[90] rounded-full bg-forest px-4 py-2 text-cream focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <motion.header
        className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-6 md:pt-4"
        animate={{ y: hidden ? "-120%" : "0%" }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <nav
          className={cn(
            "mx-auto flex h-16 max-w-[1360px] items-center justify-between rounded-full border px-3 pl-5 transition-all duration-500",
            scrolled ? "glass border-forest/10 shadow-[0_8px_40px_-12px_rgba(31,61,43,.25)] dark:border-cream/10" : "border-transparent"
          )}
          aria-label="Main"
        >
          <Link href="/" aria-label="ReWear home">
            <Logo />
          </Link>
          <ul className="isolate hidden items-center gap-1 lg:flex">
            {LINKS.map((l) => {
              const active = pathname.startsWith(l.href);
              return (
                <li key={l.href}>
                  <Link href={l.href} className={cn("relative rounded-full px-4 py-2 text-sm font-medium transition-colors", active ? "text-foreground" : "text-muted-foreground hover:text-foreground")}>
                    {active && <motion.span layoutId="nav-pill" className="absolute inset-0 -z-10 rounded-full bg-forest/[.07] dark:bg-cream/10" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
                    {l.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="flex items-center gap-1.5">
            {coins !== null ? (
              <Link href="/dashboard#wallet" className="hidden items-center gap-1.5 rounded-full bg-butter px-3 py-2 text-sm font-semibold text-forest-900 sm:flex" aria-label={`${coins} ReCoins`}>
                <Coins className="h-4 w-4" /> {coins}
              </Link>
            ) : (
              <Link href="/login" className="hidden rounded-full px-4 py-2 text-sm font-medium hover:bg-forest/5 sm:block dark:hover:bg-cream/10">
                Log in
              </Link>
            )}
            <ThemeToggle />
            <Magnetic className="hidden md:inline-block">
              <Button asChild size="default" variant="accent">
                <Link href="/list">
                  <Plus /> List an item
                </Link>
              </Button>
            </Magnetic>
            <button className="grid h-10 w-10 place-items-center rounded-full lg:hidden" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="mobile-menu" aria-label="Menu">
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="fixed inset-0 z-40 flex flex-col justify-between bg-forest px-6 pb-10 pt-28 text-cream lg:hidden"
            initial={{ clipPath: "circle(0% at 95% 4%)" }}
            animate={{ clipPath: "circle(150% at 95% 4%)" }}
            exit={{ clipPath: "circle(0% at 95% 4%)" }}
            transition={{ duration: 0.6, ease: [0.65, 0, 0.35, 1] }}
          >
            <ul className="space-y-2">
              {[{ href: "/", label: "Home" }, ...LINKS, { href: "/list", label: "List an item" }, { href: "/chat", label: "Messages" }].map((l, i) => (
                <motion.li key={l.href} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 + i * 0.05 }}>
                  <Link href={l.href} className="font-display text-5xl">
                    {l.label}
                  </Link>
                </motion.li>
              ))}
            </ul>
            <p className="text-sm text-cream/70">Resell · Swap · Donate — give clothes a second life.</p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

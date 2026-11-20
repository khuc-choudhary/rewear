"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useTransform, type PanInfo } from "framer-motion";
import { Heart, MapPin, MessageCircle, RotateCcw, Undo2, X } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { ConditionBadge } from "@/components/items/badges";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { EmptyState } from "@/components/layout/empty-state";
import { fireConfetti } from "@/components/motion/confetti";
import { Star } from "@/components/layout/doodles";
import { likeSwap, listItems, skipSwap } from "@/lib/api";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { ITEMS } from "@/lib/mock";
import { resetDemo, setState, useDemo } from "@/lib/store";
import type { Item, Match } from "@/lib/types";
import { initials, timeAgo } from "@/lib/utils";

const THRESHOLD = 120;

function SwipeCard({ item, onDecide, isTop, index }: { item: Item; onDecide: (dir: 1 | -1) => void; isTop: boolean; index: number }) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-300, 300], [-18, 18]);
  const want = useTransform(x, [20, THRESHOLD], [0, 1]);
  const skip = useTransform(x, [-THRESHOLD, -20], [1, 0]);

  const fling = useCallback(
    (dir: 1 | -1) => {
      animate(x, dir * 700, { duration: 0.35, ease: "easeIn" }).then(() => onDecide(dir));
    },
    [x, onDecide]
  );

  // expose programmatic swipe for buttons/keyboard
  useEffect(() => {
    if (!isTop) return;
    const handler = (e: Event) => fling((e as CustomEvent<1 | -1>).detail);
    window.addEventListener("swipe", handler);
    return () => window.removeEventListener("swipe", handler);
  }, [isTop, fling]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x > THRESHOLD || info.velocity.x > 600) fling(1);
    else if (info.offset.x < -THRESHOLD || info.velocity.x < -600) fling(-1);
    else animate(x, 0, { type: "spring", stiffness: 400, damping: 30 });
  };

  return (
    <motion.div
      className="absolute inset-0 touch-none select-none"
      style={{ x: isTop ? x : 0, rotate: isTop ? rotate : 0, zIndex: 10 - index }}
      drag={isTop ? "x" : false}
      dragElastic={0.9}
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={onDragEnd}
      initial={{ scale: 0.92, y: 30, opacity: 0 }}
      animate={{ scale: 1 - index * 0.05, y: index * 18, opacity: index > 2 ? 0 : 1 }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      transition={{ type: "spring", stiffness: 260, damping: 26 }}
      data-cursor={isTop ? "drag" : undefined}
      aria-hidden={!isTop}
    >
      <div className="relative h-full overflow-hidden rounded-[2.25rem] bg-card shadow-[0_40px_80px_-30px_rgba(31,61,43,.5)] ring-1 ring-forest/10">
        <img src={item.images[0]} alt={isTop ? `${item.title}, ${item.condition}, size ${item.size}` : ""} draggable={false} className="h-full w-full object-cover" />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-forest-950/90 via-forest-950/50 to-transparent p-6 pt-24 text-cream">
          <div className="flex items-center gap-2">
            <ConditionBadge condition={item.condition} />
            <span className="rounded-full bg-cream/20 px-2.5 py-1 text-xs backdrop-blur">Size {item.size}</span>
          </div>
          <h3 className="mt-3 font-display text-4xl leading-none">{item.title}</h3>
          <p className="mt-2 flex items-center gap-1 text-sm text-cream/80">
            {item.brand} · <MapPin className="h-3.5 w-3.5" /> {item.city} · {item.seller?.name.split(" ")[0]}
          </p>
        </div>
        {isTop && (
          <>
            <motion.span style={{ opacity: want }} className="absolute left-6 top-8 -rotate-12 rounded-2xl border-4 border-butter px-4 py-1 font-display text-5xl text-butter">
              WANT
            </motion.span>
            <motion.span style={{ opacity: skip }} className="absolute right-6 top-8 rotate-12 rounded-2xl border-4 border-cream px-4 py-1 font-display text-5xl text-cream">
              SKIP
            </motion.span>
          </>
        )}
      </div>
    </motion.div>
  );
}

function MatchModal({ match, onClose }: { match: Match | null; onClose: () => void }) {
  return (
    <Dialog open={!!match} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md overflow-hidden border-0 bg-forest text-center text-cream">
        {match && (
          <>
            <Star className="absolute left-8 top-8 h-8 w-8 animate-spin-slow text-butter" />
            <DialogTitle className="mt-4 text-6xl">
              It’s a <span className="italic text-butter">Match!</span>
            </DialogTitle>
            <DialogDescription className="text-cream/75">You and {match.other.name.split(" ")[0]} like each other’s pieces.</DialogDescription>
            <div className="relative mx-auto mt-8 flex h-56 w-72 items-center justify-center">
              <motion.img src={match.myItem.images[0]} alt={`Your ${match.myItem.title}`} className="absolute w-36 rounded-3xl ring-4 ring-cream" initial={{ x: -200, rotate: -40, opacity: 0 }} animate={{ x: -50, rotate: -10, opacity: 1 }} transition={{ type: "spring", stiffness: 160, damping: 14, delay: 0.1 }} />
              <motion.img src={match.theirItem.images[0]} alt={`Their ${match.theirItem.title}`} className="absolute w-36 rounded-3xl ring-4 ring-butter" initial={{ x: 200, rotate: 40, opacity: 0 }} animate={{ x: 50, rotate: 10, opacity: 1 }} transition={{ type: "spring", stiffness: 160, damping: 14, delay: 0.2 }} />
              <motion.span className="absolute z-10 grid h-14 w-14 place-items-center rounded-full bg-terracotta" initial={{ scale: 0 }} animate={{ scale: [0, 1.3, 1] }} transition={{ delay: 0.55, duration: 0.5 }}>
                <Heart className="h-6 w-6 fill-forest-950 text-forest-950" />
              </motion.span>
            </div>
            <p className="mt-4 text-sm text-cream/75">+30 ReCoins added to your wallet</p>
            <div className="mt-6 flex flex-col gap-2">
              <Button asChild variant="butter" size="lg">
                <Link href="/chat">
                  <MessageCircle /> Say hi to {match.other.name.split(" ")[0]}
                </Link>
              </Button>
              <Button variant="ghost" className="text-cream hover:bg-cream/10" onClick={onClose}>
                Keep swiping
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function SwapClient() {
  const seen = useDemo((s) => s.swapSeen);
  const matches = useDemo((s) => s.matches);
  const myItems = useDemo((s) => s.myItems);
  const [match, setMatch] = useState<Match | null>(null);
  const [history, setHistory] = useState<string[]>([]);

  const [source, setSource] = useState<Item[]>(() => ITEMS.filter((i) => i.mode === "swap"));
  useEffect(() => {
    if (isSupabaseConfigured) listItems({ mode: "swap" }).then(setSource).catch(() => {});
  }, []);
  const deck = useMemo(() => source.filter((i) => !seen.includes(i.id)), [source, seen]);
  const offering = myItems.find((i) => i.mode === "swap" && i.status === "available");

  const decide = useCallback(
    async (item: Item, dir: 1 | -1) => {
      setHistory((h) => [...h, item.id]);
      setState((s) => ({ swapSeen: s.swapSeen.includes(item.id) ? s.swapSeen : [...s.swapSeen, item.id] }));
      if (dir === -1) return skipSwap(item.id);
      try {
        const m = await likeSwap(item, offering?.id);
        if (m) {
          fireConfetti();
          setMatch(m);
        } else toast("Added to your wants", { description: "We’ll tell you if they like your stuff back." });
      } catch (e) {
        toast.error((e as Error).message);
      }
    },
    [offering]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input,textarea")) return;
      if (e.key === "ArrowRight") window.dispatchEvent(new CustomEvent("swipe", { detail: 1 }));
      if (e.key === "ArrowLeft") window.dispatchEvent(new CustomEvent("swipe", { detail: -1 }));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const undo = () => {
    const last = history.at(-1);
    if (!last) return;
    setHistory((h) => h.slice(0, -1));
    setState((s) => ({ swapSeen: s.swapSeen.filter((x) => x !== last), swapLiked: s.swapLiked.filter((x) => x !== last) }));
  };

  return (
    <>
      <PageHeader eyebrow="Swap Zone" title="Swipe right on *style*" sub="Drag right if you want it, left to skip (or use your arrow keys). When you both like each other’s pieces, it’s a match.">
        {offering && (
          <div className="flex items-center gap-3 rounded-full border border-border bg-card p-1.5 pr-5">
            <img src={offering.images[0]} alt="" className="h-11 w-11 rounded-full object-cover" />
            <div className="text-sm">
              <p className="text-xs text-muted-foreground">You’re offering</p>
              <p className="font-medium">{offering.title}</p>
            </div>
          </div>
        )}
      </PageHeader>

      <div className="container grid gap-12 lg:grid-cols-[1fr_380px]">
        <section aria-label="Swipe deck" className="flex flex-col items-center">
          <div className="relative h-[560px] w-full max-w-[400px]">
            <div aria-hidden className="absolute -inset-10 animate-blob bg-butter/40 dark:bg-butter/10" />
            <AnimatePresence>
              {deck.slice(0, 4).map((item, i) => (
                <SwipeCard key={item.id} item={item} index={i} isTop={i === 0} onDecide={(d) => decide(item, d)} />
              )).reverse()}
            </AnimatePresence>
            {deck.length === 0 && (
              <div className="relative grid h-full place-items-center">
                <EmptyState title="You’ve seen it all!" body="New swap listings drop every hour. Come back soon, or list something to attract more matches." action={<Button onClick={resetDemo} variant="outline"><RotateCcw /> Restart demo deck</Button>} />
              </div>
            )}
          </div>
          {deck.length > 0 && (
            <div className="relative z-20 mt-10 flex items-center gap-5">
              <motion.button whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.9 }} onClick={() => window.dispatchEvent(new CustomEvent("swipe", { detail: -1 }))} className="grid h-16 w-16 place-items-center rounded-full border border-border bg-card shadow-lg" aria-label="Skip">
                <X className="h-7 w-7" />
              </motion.button>
              <motion.button whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.9 }} onClick={undo} disabled={!history.length} className="grid h-12 w-12 place-items-center rounded-full border border-border bg-card disabled:opacity-40" aria-label="Undo last swipe">
                <Undo2 className="h-5 w-5" />
              </motion.button>
              <motion.button whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.9 }} onClick={() => window.dispatchEvent(new CustomEvent("swipe", { detail: 1 }))} className="grid h-16 w-16 place-items-center rounded-full bg-butter text-forest-900 shadow-lg" aria-label="Want it">
                <Heart className="h-7 w-7" />
              </motion.button>
            </div>
          )}
          <p className="mt-4 text-sm text-muted-foreground">{deck.length} pieces left in your deck</p>
        </section>

        <aside aria-labelledby="matches-title">
          <div className="rounded-4xl bg-card p-6 ring-1 ring-forest/5 dark:ring-cream/10">
            <div className="mb-5 flex items-center justify-between">
              <h2 id="matches-title" className="font-display text-3xl">
                Your matches
              </h2>
              <span className="rounded-full bg-butter px-2.5 py-1 text-xs font-semibold text-forest-900">{matches.length}</span>
            </div>
            {matches.length === 0 ? (
              <p className="text-sm text-muted-foreground">No matches yet. Keep swiping!</p>
            ) : (
              <ul className="space-y-3">
                <AnimatePresence initial={false}>
                  {matches.map((m) => (
                    <motion.li key={m.id} layout initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}>
                      <Link href="/chat" className="flex items-center gap-3 rounded-3xl p-2 transition hover:bg-muted">
                        <span className="relative flex">
                          <img src={m.myItem.images[0]} alt="" className="h-14 w-12 rounded-xl object-cover ring-2 ring-card" />
                          <img src={m.theirItem.images[0]} alt="" className="-ml-4 mt-2 h-14 w-12 rounded-xl object-cover ring-2 ring-card" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold">{m.theirItem.title}</span>
                          <span className="block truncate text-xs text-muted-foreground">
                            with {m.other.name} · {timeAgo(m.createdAt)}
                          </span>
                        </span>
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-semibold text-cream" style={{ background: m.other.tone }}>
                          {initials(m.other.name)}
                        </span>
                      </Link>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}
          </div>
        </aside>
      </div>
      <MatchModal match={match} onClose={() => setMatch(null)} />
    </>
  );
}

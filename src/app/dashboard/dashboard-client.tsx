"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Coins, Droplets, Gift, Heart, LayoutGrid, LogOut, MessageCircle, Package, Plus, Repeat2, Shirt, Sprout, Wind } from "lucide-react";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { ModeChip } from "@/components/items/badges";
import { ItemCard, PriceTag } from "@/components/items/item-card";
import { EmptyState } from "@/components/layout/empty-state";
import { Squiggle, Star } from "@/components/layout/doodles";
import { getCurrentUser, getMyDashboard, signOut } from "@/lib/api";
import { totalImpact } from "@/lib/eco";
import { DEMO_ME, ITEMS, ORDERS } from "@/lib/mock";
import { balance, resetDemo, useDemo } from "@/lib/store";
import type { Item, Match, Profile, RecoinTxn } from "@/lib/types";
import { cn, initials, inr, timeAgo } from "@/lib/utils";

const LEVELS = [
  { name: "Seedling", at: 0 },
  { name: "Sapling", at: 10_000 },
  { name: "Grove", at: 30_000 },
  { name: "Forest", at: 75_000 },
];

function EcoMeter({ water, co2, items }: { water: number; co2: number; items: number }) {
  const idx = LEVELS.findLastIndex((l) => water >= l.at);
  const next = LEVELS[idx + 1];
  const pct = next ? (water - LEVELS[idx].at) / (next.at - LEVELS[idx].at) : 1;
  const R = 88;
  const C = 2 * Math.PI * R;
  return (
    <div className="relative overflow-hidden rounded-4xl bg-forest p-7 text-cream ring-1 ring-cream/10 dark:bg-forest-800 md:p-9">
      <div className="flex flex-col items-center gap-8 sm:flex-row">
        <div className="relative h-52 w-52 shrink-0">
          <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90" role="img" aria-label={`Eco level ${LEVELS[idx].name}, ${Math.round(pct * 100)}% to next level`}>
            <circle cx="100" cy="100" r={R} fill="none" stroke="currentColor" strokeOpacity=".12" strokeWidth="14" />
            <motion.circle cx="100" cy="100" r={R} fill="none" stroke="#F2D58A" strokeWidth="14" strokeLinecap="round" strokeDasharray={C} initial={{ strokeDashoffset: C }} animate={{ strokeDashoffset: C * (1 - pct) }} transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1], delay: 0.3 }} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <Sprout className="h-7 w-7 text-sage" aria-hidden />
            <span className="mt-1 font-display text-4xl leading-none">{LEVELS[idx].name}</span>
            <span className="mt-1 text-xs text-cream/60">{next ? `${Math.round(pct * 100)}% to ${next.name}` : "Max level!"}</span>
          </div>
        </div>
        <div className="w-full">
          <p className="text-xs font-semibold uppercase tracking-[.25em] text-butter">Your eco-impact</p>
          <dl className="mt-4 grid grid-cols-3 gap-3">
            {[
              { icon: Droplets, v: `${(water / 1000).toFixed(1)}k L`, l: "water saved" },
              { icon: Wind, v: `${co2} kg`, l: "CO₂ avoided" },
              { icon: Shirt, v: String(items), l: "items rehomed" },
            ].map((s) => (
              <div key={s.l} className="rounded-3xl bg-cream/[.07] p-4">
                <s.icon className="h-5 w-5 text-sage" aria-hidden />
                <dd className="mt-2 font-display text-3xl leading-none">{s.v}</dd>
                <dt className="mt-1 text-xs text-cream/60">{s.l}</dt>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm text-cream/70">That’s about {(water / 3 / 365).toFixed(1)} years of drinking water for one person.</p>
        </div>
      </div>
      <Star className="absolute right-6 top-6 h-6 w-6 animate-spin-slow text-terracotta" />
    </div>
  );
}

function Wallet({ txns }: { txns: RecoinTxn[] }) {
  const bal = balance(txns);
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1.3fr]" id="wallet">
      <div className="relative overflow-hidden rounded-4xl bg-butter p-8 text-forest-900">
        <Coins className="h-8 w-8" aria-hidden />
        <p className="mt-8 text-sm font-medium opacity-80">ReCoins balance</p>
        <p className="font-display text-8xl leading-none">{bal}</p>
        <p className="mt-2 text-sm opacity-80">≈ {inr(bal / 2)} in perks</p>
        <div className="mt-8 flex flex-wrap gap-2">
          {[
            ["Free doorstep pickup", 100],
            ["Featured listing (3 days)", 150],
            ["₹100 off delivery", 200],
          ].map(([label, cost]) => (
            <button
              key={label}
              disabled={bal < (cost as number)}
              onClick={() => toast.success(`Redeemed: ${label}`, { description: "Applied to your next order." })}
              className="rounded-full bg-forest px-4 py-2 text-xs font-semibold text-cream transition hover:bg-forest-800 disabled:opacity-40"
            >
              {label} · {cost}
            </button>
          ))}
        </div>
        <Squiggle className="absolute -right-10 top-10 w-40 text-terracotta" />
      </div>
      <div className="rounded-4xl bg-card p-6 ring-1 ring-forest/5 dark:ring-cream/10">
        <h3 className="mb-4 font-display text-3xl">Activity</h3>
        <ul className="divide-y divide-border">
          {txns.map((t) => (
            <li key={t.id} className="flex items-center justify-between gap-4 py-3">
              <span className="flex items-center gap-3">
                <span className={cn("grid h-9 w-9 place-items-center rounded-full", t.amount > 0 ? "bg-sage-100 text-forest-500" : "bg-terracotta-100 text-terracotta-800")}>
                  {t.amount > 0 ? <ArrowDownRight className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                </span>
                <span>
                  <span className="block text-sm font-medium">{t.reason}</span>
                  <span className="block text-xs text-muted-foreground">{timeAgo(t.createdAt)}</span>
                </span>
              </span>
              <span className={cn("font-semibold tabular-nums", t.amount > 0 ? "text-forest-500 dark:text-sage" : "text-terracotta-700 dark:text-terracotta-300")}>
                {t.amount > 0 ? "+" : ""}
                {t.amount}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const STATUS_STYLE: Record<Item["status"], string> = {
  available: "bg-sage-100 text-forest-900",
  reserved: "bg-butter-100 text-forest-900",
  swapped: "bg-butter text-forest-900",
  sold: "bg-terracotta-100 text-terracotta-800",
  claimed: "bg-sage text-forest-900",
};

export function DashboardClient() {
  const demo = {
    myItems: useDemo((s) => s.myItems),
    matches: useDemo((s) => s.matches),
    recoins: useDemo((s) => s.recoins),
    conversations: useDemo((s) => s.conversations),
    wishlist: useDemo((s) => s.wishlist),
  };
  const [live, setLive] = useState<{ myItems: Item[]; recoins: RecoinTxn[]; matches: Match[] } | null>(null);
  const [tab, setTab] = useState("overview");
  const [me, setMe] = useState<Profile>(DEMO_ME);

  useEffect(() => {
    getMyDashboard().then((d) => d && setLive(d));
    getCurrentUser().then((u) => u && setMe(u));
    if (window.location.hash === "#wallet") setTab("wallet");
  }, []);

  const myItems = live?.myItems ?? demo.myItems;
  const matches = live?.matches ?? demo.matches;
  const recoins = live?.recoins ?? demo.recoins;
  const rehomed = myItems.filter((i) => i.status !== "available");
  const impact = totalImpact([...rehomed, ...matches.map((m) => m.myItem)]);
  const saved = ITEMS.filter((i) => demo.wishlist.includes(i.id));

  return (
    <div className="container pb-10 pt-32 md:pt-36">
      <div className="mb-10 flex flex-wrap items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <span className="grid h-20 w-20 place-items-center rounded-full bg-terracotta font-display text-3xl text-forest-950">{initials(me.name)}</span>
          <div>
            <p className="text-sm text-muted-foreground">Namaste,</p>
            <h1 className="font-display text-5xl leading-none md:text-6xl">
              {me.name.split(" ")[0]} <span className="italic text-terracotta-700 dark:text-terracotta-300">✦</span>
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {me.city} · ★ {me.rating} · member since {me.joined}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="accent">
            <Link href="/list">
              <Plus /> New listing
            </Link>
          </Button>
          <Button
            variant="outline"
            onClick={async () => {
              await signOut();
              resetDemo();
              toast("Signed out");
              window.location.href = "/";
            }}
          >
            <LogOut /> Sign out
          </Button>
        </div>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mb-8 flex w-full justify-start overflow-x-auto no-scrollbar md:w-auto">
          {[
            ["overview", LayoutGrid, "Overview"],
            ["listings", Shirt, "My listings"],
            ["matches", Repeat2, "Matches"],
            ["orders", Package, "Orders"],
            ["chats", MessageCircle, "Chats"],
            ["wallet", Coins, "ReCoins"],
          ].map(([v, Icon, l]) => {
            const I = Icon as typeof Shirt;
            return (
              <TabsTrigger key={v as string} value={v as string}>
                <I className="h-4 w-4" /> {l as string}
              </TabsTrigger>
            );
          })}
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
            <EcoMeter water={impact.water} co2={impact.co2} items={impact.items} />
            <div className="grid grid-cols-2 gap-4">
              {[
                { l: "Active listings", v: myItems.filter((i) => i.status === "available").length, c: "bg-terracotta-100 text-terracotta-800 dark:bg-forest-900 dark:text-terracotta-300", icon: Shirt },
                { l: "Swap matches", v: matches.length, c: "bg-butter-100 text-forest-900 dark:bg-forest-900 dark:text-butter", icon: Repeat2 },
                { l: "Wishlist", v: demo.wishlist.length, c: "bg-sage-100 text-forest-900 dark:bg-forest-900 dark:text-sage", icon: Heart },
                { l: "ReCoins", v: balance(recoins), c: "bg-card ring-1 ring-forest/5 dark:ring-cream/10", icon: Coins },
              ].map((s, i) => (
                <motion.div key={s.l} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.07 }} className={cn("flex flex-col justify-between rounded-4xl p-5", s.c)}>
                  <s.icon className="h-5 w-5" aria-hidden />
                  <div>
                    <p className="mt-6 font-display text-5xl leading-none">{s.v}</p>
                    <p className="mt-1 text-sm opacity-80">{s.l}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
          <div>
            <h2 className="mb-4 mt-6 font-display text-3xl">Saved for later</h2>
            {saved.length ? (
              <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
                {saved.map((s) => (
                  <ItemCard key={s.id} item={{ ...s, aspect: 0.8 }} />
                ))}
              </div>
            ) : (
              <EmptyState title="No saved items" body="Tap the heart on anything you love to keep it here." action={<Button asChild><Link href="/explore">Explore</Link></Button>} />
            )}
          </div>
        </TabsContent>

        <TabsContent value="listings">
          {myItems.length ? (
            <ul className="grid gap-4 md:grid-cols-2">
              {myItems.map((it) => (
                <li key={it.id} className="flex items-center gap-4 rounded-3xl bg-card p-3 ring-1 ring-forest/5 dark:ring-cream/10">
                  <img src={it.images[0]} alt="" className="h-24 w-20 rounded-2xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <ModeChip mode={it.mode} />
                      <span className={cn("rounded-full px-2.5 py-1 text-xs font-medium capitalize", STATUS_STYLE[it.status])}>{it.status}</span>
                    </div>
                    <Link href={`/item/${it.id}`} className="mt-2 block truncate font-medium hover:underline">
                      {it.title}
                    </Link>
                    <p className="text-sm text-muted-foreground">
                      <PriceTag item={it} className="text-sm" /> · {it.likes} likes · {timeAgo(it.createdAt)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="Your rail is empty" body="List your first piece and earn ReCoins." action={<Button asChild><Link href="/list">List an item</Link></Button>} />
          )}
        </TabsContent>

        <TabsContent value="matches">
          {matches.length ? (
            <ul className="grid gap-4 md:grid-cols-2">
              {matches.map((m) => (
                <li key={m.id} className="flex items-center gap-5 rounded-3xl bg-butter-100 p-4 text-forest-900 dark:bg-forest-900 dark:text-cream">
                  <span className="relative flex shrink-0">
                    <img src={m.myItem.images[0]} alt={`Your ${m.myItem.title}`} className="h-24 w-20 -rotate-6 rounded-2xl object-cover ring-4 ring-cream" />
                    <img src={m.theirItem.images[0]} alt={`Their ${m.theirItem.title}`} className="-ml-6 mt-3 h-24 w-20 rotate-6 rounded-2xl object-cover ring-4 ring-butter" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold uppercase tracking-widest opacity-70">Matched {timeAgo(m.createdAt)}</p>
                    <p className="mt-1 truncate font-medium">
                      {m.myItem.title} ⇄ {m.theirItem.title}
                    </p>
                    <p className="text-sm opacity-75">with {m.other.name}, {m.other.city}</p>
                  </div>
                  <Button asChild size="sm" variant="default">
                    <Link href="/chat">Chat</Link>
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="No matches yet" body="Head to the Swap Zone and start swiping." action={<Button asChild variant="butter"><Link href="/swap">Open Swap Zone</Link></Button>} />
          )}
        </TabsContent>

        <TabsContent value="orders">
          <ul className="space-y-3">
            {ORDERS.map((o) => (
              <li key={o.id} className="flex flex-wrap items-center gap-4 rounded-3xl bg-card p-4 ring-1 ring-forest/5 dark:ring-cream/10">
                <img src={o.item.images[0]} alt="" className="h-20 w-16 rounded-2xl object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{o.item.title}</p>
                  <p className="text-sm text-muted-foreground">
                    Order #{o.id.toUpperCase()} · {inr(o.amount)} · {timeAgo(o.date)}
                  </p>
                </div>
                <span className={cn("rounded-full px-3 py-1.5 text-xs font-semibold", o.status === "Delivered" ? "bg-sage text-forest-900" : "bg-butter text-forest-900")}>{o.status}</span>
              </li>
            ))}
          </ul>
        </TabsContent>

        <TabsContent value="chats">
          <ul className="space-y-3">
            {demo.conversations.map((c) => (
              <li key={c.id}>
                <Link href={`/chat?c=${c.id}`} className="flex items-center gap-4 rounded-3xl bg-card p-4 ring-1 ring-forest/5 transition hover:ring-forest/20 dark:ring-cream/10">
                  <span className="grid h-12 w-12 place-items-center rounded-full font-semibold text-cream" style={{ background: c.other.tone }}>
                    {initials(c.other.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{c.other.name}</p>
                    <p className="truncate text-sm text-muted-foreground">{c.lastMessage}</p>
                  </div>
                  {c.unread > 0 && <span className="rounded-full bg-terracotta px-2 py-0.5 text-xs font-semibold text-forest-950">{c.unread}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </TabsContent>

        <TabsContent value="wallet">
          <Wallet txns={recoins} />
          <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
            <Gift className="h-4 w-4" /> Earn +50 per donation, +30 per swap match, +10 per resell listing.
          </p>
        </TabsContent>
      </Tabs>
    </div>
  );
}

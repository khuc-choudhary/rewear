"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check, Gift, HandHeart, Loader2, Package, Truck } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { ItemGrid, ItemGridSkeleton } from "@/components/items/item-grid";
import { EmptyState } from "@/components/layout/empty-state";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { FadeUp, MaskText } from "@/components/motion/reveal";
import { Squiggle, Star } from "@/components/layout/doodles";
import { listItems, requestNgoPickup } from "@/lib/api";
import { CITIES } from "@/lib/constants";
import { NGOS } from "@/lib/mock";
import type { Item } from "@/lib/types";
import { cn } from "@/lib/utils";

const CATS = ["All", "Kids", "Women", "Men"] as const;

export function DonateClient() {
  const [items, setItems] = useState<Item[] | null>(null);
  const [cat, setCat] = useState<(typeof CATS)[number]>("All");
  const [ngo, setNgo] = useState(NGOS[2].name);
  const [form, setForm] = useState({ address: "", city: "Ahmedabad", date: "", bags: 1, phone: "" });
  const [busy, setBusy] = useState(false);
  const [booked, setBooked] = useState(false);

  useEffect(() => {
    listItems({ mode: "donate" }).then(setItems);
  }, []);

  const shown = items?.filter((i) => cat === "All" || i.gender === cat);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await requestNgoPickup({ ngo, ...form });
      setBooked(true);
      toast.success("Pickup booked!", { description: `${ngo} will collect on ${form.date}. +50 ReCoins` });
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader eyebrow="Donate Corner" title="Kindness, *folded* neatly" sub="Free clothes from neighbours who’d rather share than store. Claim what you need, or book a doorstep pickup for an NGO.">
        <Button asChild variant="sage" size="lg">
          <Link href="/list">
            <Gift /> Donate a piece
          </Link>
        </Button>
      </PageHeader>

      <div className="container">
        <div className="mb-12 grid gap-4 sm:grid-cols-3">
          {[
            { icon: HandHeart, v: "12,840", l: "pieces given free this year" },
            { icon: Truck, v: "42", l: "partner NGOs doing pickups" },
            { icon: Package, v: "+50", l: "ReCoins for every donation" },
          ].map((s, i) => (
            <FadeUp key={s.l} delay={i * 0.08}>
              <div className="flex items-center gap-4 rounded-3xl bg-sage-100 p-5 text-forest-900 dark:bg-forest-900 dark:text-cream">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-sage">
                  <s.icon className="h-5 w-5 text-forest-900" aria-hidden />
                </span>
                <span>
                  <span className="block font-display text-4xl leading-none">{s.v}</span>
                  <span className="text-sm opacity-80">{s.l}</span>
                </span>
              </div>
            </FadeUp>
          ))}
        </div>

        <section aria-labelledby="free-title">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <h2 id="free-title" className="font-display text-4xl md:text-5xl">
              Free to a <span className="italic">good home</span>
            </h2>
            <div className="isolate flex gap-1 rounded-full border border-border bg-card p-1" role="tablist" aria-label="Filter donations">
              {CATS.map((c) => (
                <button key={c} role="tab" aria-selected={cat === c} onClick={() => setCat(c)} className={cn("relative rounded-full px-4 py-2 text-sm font-medium", cat === c ? "text-forest-900" : "text-muted-foreground")}>
                  {cat === c && <motion.span layoutId="don-tab" className="absolute inset-0 -z-10 rounded-full bg-sage" />}
                  {c}
                </button>
              ))}
            </div>
          </div>
          {!shown ? <ItemGridSkeleton count={4} /> : shown.length ? <ItemGrid items={shown} /> : <EmptyState title="All claimed for now" body="Generous folks list new donations daily. Check back tomorrow!" />}
        </section>

        <section className="mt-28 grid gap-10 rounded-[2.5rem] bg-forest p-6 text-cream md:p-14 lg:grid-cols-[1fr_1.1fr]" aria-labelledby="ngo-title">
          <div className="relative">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[.25em] text-butter">NGO pickup</p>
            <MaskText as="h2" text="Got a whole *bag* to give?" className="font-display text-5xl md:text-6xl" />
            <h2 id="ngo-title" className="sr-only">Request an NGO pickup</h2>
            <p className="mt-4 max-w-md text-cream/75">Pick a partner NGO and a date. They’ll collect from your doorstep, sort, and route everything to families, shelters and schools.</p>
            <Squiggle className="mt-6 w-32 text-terracotta" />
            <ul className="mt-8 space-y-3" role="radiogroup" aria-label="Choose an NGO">
              {NGOS.map((n) => (
                <li key={n.id}>
                  <button type="button" role="radio" aria-checked={ngo === n.name} onClick={() => setNgo(n.name)} className={cn("flex w-full items-center justify-between gap-4 rounded-3xl border p-4 text-left transition", ngo === n.name ? "border-butter bg-cream/10" : "border-cream/15 hover:border-cream/40")}>
                    <span>
                      <span className="block font-semibold">{n.name}</span>
                      <span className="block text-sm text-cream/65">
                        {n.city} · {n.focus}
                      </span>
                    </span>
                    <span className="flex items-center gap-2">
                      {!n.pickup && <span className="rounded-full bg-cream/10 px-2 py-0.5 text-xs">Drop-off only</span>}
                      <span className={cn("grid h-6 w-6 place-items-center rounded-full border", ngo === n.name ? "border-butter bg-butter text-forest-900" : "border-cream/30")}>{ngo === n.name && <Check className="h-3.5 w-3.5" />}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <Star className="absolute -right-2 top-0 h-8 w-8 animate-spin-slow text-butter" />
          </div>

          <div className="rounded-4xl bg-cream p-6 text-forest md:p-8">
            {booked ? (
              <div className="flex h-full flex-col items-center justify-center py-10 text-center">
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="grid h-20 w-20 place-items-center rounded-full bg-sage">
                  <Truck className="h-9 w-9" />
                </motion.span>
                <h3 className="mt-6 font-display text-4xl">Pickup booked</h3>
                <p className="mt-2 max-w-xs text-sm text-forest/70">
                  {ngo} will reach {form.address}, {form.city} on {form.date}. Keep your bag(s) ready!
                </p>
                <Button className="mt-6" variant="outline" onClick={() => setBooked(false)}>
                  Book another
                </Button>
              </div>
            ) : (
              <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Label htmlFor="addr">Pickup address</Label>
                  <Input id="addr" required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="B-204, Shivalik Heights, Satellite" className="bg-white text-forest" />
                </div>
                <div>
                  <Label htmlFor="pcity">City</Label>
                  <Select id="pcity" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="bg-white text-forest">
                    {CITIES.map((c) => <option key={c}>{c}</option>)}
                  </Select>
                </div>
                <div>
                  <Label htmlFor="pdate">Preferred date</Label>
                  <Input id="pdate" type="date" required min={new Date().toISOString().slice(0, 10)} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="bg-white text-forest" />
                </div>
                <div>
                  <Label htmlFor="bags">Number of bags</Label>
                  <Input id="bags" type="number" min={1} max={20} value={form.bags} onChange={(e) => setForm({ ...form, bags: +e.target.value })} className="bg-white text-forest" />
                </div>
                <div>
                  <Label htmlFor="phone">Phone</Label>
                  <Input id="phone" type="tel" required pattern="[0-9+ ]{10,14}" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 98xxx xxxxx" className="bg-white text-forest" />
                </div>
                <Button type="submit" size="lg" variant="sage" className="mt-2 sm:col-span-2" disabled={busy}>
                  {busy ? <Loader2 className="animate-spin" /> : <Truck />} Request pickup from {ngo}
                </Button>
                <p className="text-xs text-forest/60 sm:col-span-2">Your details are shared only with the NGO you pick.</p>
              </form>
            )}
          </div>
        </section>
      </div>
    </>
  );
}

"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/layout/empty-state";
import { ItemGrid, ItemGridSkeleton } from "@/components/items/item-grid";
import { MODE_ICON } from "@/components/items/badges";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { listItems } from "@/lib/api";
import { CATEGORIES, CITIES, CONDITIONS, GENDERS, MODES } from "@/lib/constants";
import type { Category, Condition, Filters, Gender, Item, Mode } from "@/lib/types";
import { cn, inr } from "@/lib/utils";

const MAX_PRICE = 10000;
const SIZE_OPTIONS = ["XS", "S", "M", "L", "XL", "28", "32", "40", "42", "Free Size", "Kids"];

type Sort = "new" | "price-asc" | "price-desc" | "popular";

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-full border px-3.5 py-1.5 text-sm transition",
        active ? "border-forest bg-forest text-cream dark:border-cream dark:bg-cream dark:text-forest" : "border-border hover:border-forest/40 dark:hover:border-cream/40"
      )}
    >
      {children}
    </button>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-b border-border pb-6">
      <legend className="mb-3 text-xs font-semibold uppercase tracking-[.18em] text-muted-foreground">{title}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

const toggle = <T,>(arr: T[] | undefined, v: T) => (arr?.includes(v) ? arr.filter((x) => x !== v) : [...(arr ?? []), v]);

function FilterPanel({ f, set, mode }: { f: Filters; set: (p: Partial<Filters>) => void; mode: Filters["mode"] }) {
  return (
    <div className="space-y-6">
      <FilterGroup title="Category">
        {CATEGORIES.map((c) => (
          <Chip key={c.value} active={!!f.categories?.includes(c.value)} onClick={() => set({ categories: toggle<Category>(f.categories, c.value) })}>
            {c.label}
          </Chip>
        ))}
      </FilterGroup>
      <FilterGroup title="Gender">
        {GENDERS.map((g) => (
          <Chip key={g} active={!!f.genders?.includes(g)} onClick={() => set({ genders: toggle<Gender>(f.genders, g) })}>
            {g}
          </Chip>
        ))}
      </FilterGroup>
      <FilterGroup title="Size">
        {SIZE_OPTIONS.map((s) => (
          <Chip key={s} active={!!f.sizes?.includes(s)} onClick={() => set({ sizes: toggle(f.sizes, s) })}>
            {s}
          </Chip>
        ))}
      </FilterGroup>
      <FilterGroup title="Condition">
        {CONDITIONS.map((c) => (
          <Chip key={c} active={!!f.conditions?.includes(c)} onClick={() => set({ conditions: toggle<Condition>(f.conditions, c) })}>
            {c}
          </Chip>
        ))}
      </FilterGroup>
      <FilterGroup title="City">
        {CITIES.map((c) => (
          <Chip key={c} active={!!f.cities?.includes(c)} onClick={() => set({ cities: toggle(f.cities, c) })}>
            {c}
          </Chip>
        ))}
      </FilterGroup>
      {(mode === "resell" || mode === "all") && (
        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[.18em] text-muted-foreground" id="price-label">
            Price range (resell)
          </p>
          <Slider aria-labelledby="price-label" min={0} max={MAX_PRICE} step={100} value={f.price ?? [0, MAX_PRICE]} onValueChange={(v) => set({ price: [v[0], v[1]] })} />
          <div className="mt-2 flex justify-between text-sm text-muted-foreground">
            <span>{inr(f.price?.[0] ?? 0)}</span>
            <span>{inr(f.price?.[1] ?? MAX_PRICE)}+</span>
          </div>
        </div>
      )}
    </div>
  );
}

export function ExploreClient() {
  const params = useSearchParams();
  const router = useRouter();
  const mode = (params.get("mode") as Mode | null) ?? "all";
  const [f, setF] = useState<Filters>(() => ({ cities: params.get("city") ? [params.get("city")!] : [] }));
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("new");
  const [items, setItems] = useState<Item[] | null>(null);

  const set = (p: Partial<Filters>) => setF((prev) => ({ ...prev, ...p }));
  const setMode = (m: Filters["mode"]) => {
    const sp = new URLSearchParams(params.toString());
    if (m === "all") sp.delete("mode");
    else sp.set("mode", m!);
    router.replace(`/explore?${sp.toString()}`, { scroll: false });
  };

  // Debounced fetch on every filter change
  useEffect(() => {
    setItems(null);
    const id = setTimeout(() => {
      // Kids sizes are grouped under one chip
      const sizes = f.sizes?.flatMap((s) => (s === "Kids" ? ["0-6M", "4-5Y", "6-7Y", "10-12Y"] : [s]));
      listItems({ ...f, sizes, mode, q, price: f.price && (f.price[0] > 0 || f.price[1] < MAX_PRICE) ? [f.price[0], f.price[1] >= MAX_PRICE ? 1e9 : f.price[1]] : undefined })
        .then(setItems)
        .catch(() => setItems([]));
    }, 250);
    return () => clearTimeout(id);
  }, [f, mode, q]);

  const sorted = useMemo(() => {
    if (!items) return null;
    const arr = [...items];
    if (sort === "price-asc") arr.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
    if (sort === "price-desc") arr.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
    if (sort === "popular") arr.sort((a, b) => b.likes - a.likes);
    if (sort === "new") arr.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
    return arr;
  }, [items, sort]);

  const activeCount = (f.categories?.length ?? 0) + (f.genders?.length ?? 0) + (f.sizes?.length ?? 0) + (f.conditions?.length ?? 0) + (f.cities?.length ?? 0) + (f.price ? 1 : 0);
  const tabs: { value: Filters["mode"]; label: string; dot?: string }[] = [
    { value: "all", label: "Everything" },
    { value: "resell", label: "Resell", dot: "bg-terracotta" },
    { value: "swap", label: "Swap", dot: "bg-butter" },
    { value: "donate", label: "Donate", dot: "bg-sage" },
  ];

  return (
    <>
      <PageHeader eyebrow="Explore" title="Find your next *favourite* thing" sub="Hundreds of pre-loved pieces from closets across India. Filter by size, city or mood.">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search kurtis, Levi’s, sarees…" className="h-14 rounded-full pl-11" aria-label="Search items" />
        </div>
      </PageHeader>

      <div className="container">
        <div className="sticky top-24 z-30 -mx-2 mb-8 flex flex-wrap items-center justify-between gap-3 rounded-full px-2 py-2 md:static">
          <div role="tablist" aria-label="Mode" className="glass isolate flex gap-1 overflow-x-auto rounded-full border border-border p-1 no-scrollbar">
            {tabs.map((t) => {
              const active = mode === t.value;
              const Icon = t.value !== "all" ? MODE_ICON[t.value as Mode] : null;
              return (
                <button
                  key={t.value}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMode(t.value)}
                  className={cn("relative flex h-10 items-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-medium transition-colors", active ? "text-forest-950" : "text-muted-foreground hover:text-foreground")}
                >
                  {active && (
                    <motion.span
                      layoutId="mode-tab"
                      className={cn("absolute inset-0 -z-10 rounded-full", t.value === "all" ? "bg-cream-300 dark:bg-cream" : MODES[t.value as Mode].bg)}
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    />
                  )}
                  {Icon ? <Icon className="h-4 w-4" aria-hidden /> : <span className="h-2 w-2 rounded-full bg-forest" aria-hidden />}
                  {t.label}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2">
            <Select value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Sort by" className="h-11 w-44 rounded-full">
              <option value="new">Newest first</option>
              <option value="popular">Most loved</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </Select>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" className="lg:hidden">
                  <SlidersHorizontal /> Filters {activeCount > 0 && <span className="rounded-full bg-terracotta px-1.5 text-xs text-forest-950">{activeCount}</span>}
                </Button>
              </DialogTrigger>
              <DialogContent className="max-h-[85vh] overflow-y-auto" data-lenis-prevent>
                <DialogTitle className="mb-6">Filters</DialogTitle>
                <FilterPanel f={f} set={set} mode={mode} />
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="grid gap-10 lg:grid-cols-[280px_1fr]">
          <aside className="hidden lg:block" aria-label="Filters">
            <div className="sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto pb-10 pr-2 no-scrollbar" data-lenis-prevent>
              <div className="mb-6 flex items-center justify-between">
                <h2 className="font-display text-3xl">Filters</h2>
                {activeCount > 0 && (
                  <button className="text-sm underline underline-offset-4" onClick={() => setF({})}>
                    Clear all
                  </button>
                )}
              </div>
              <FilterPanel f={f} set={set} mode={mode} />
            </div>
          </aside>

          <section aria-live="polite" aria-busy={!sorted}>
            <AnimatePresence>
              {activeCount > 0 && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="mb-5 flex flex-wrap gap-2 overflow-hidden">
                  {[...(f.categories ?? []), ...(f.genders ?? []), ...(f.sizes ?? []), ...(f.conditions ?? []), ...(f.cities ?? [])].map((v) => (
                    <button
                      key={v}
                      onClick={() => setF((p) => ({ categories: p.categories?.filter((x) => x !== v), genders: p.genders?.filter((x) => x !== v), sizes: p.sizes?.filter((x) => x !== v), conditions: p.conditions?.filter((x) => x !== v), cities: p.cities?.filter((x) => x !== v), price: p.price }))}
                      className="flex items-center gap-1.5 rounded-full bg-butter px-3 py-1.5 text-sm text-forest-900"
                      aria-label={`Remove filter ${v}`}
                    >
                      {CATEGORIES.find((c) => c.value === v)?.label ?? v} <X className="h-3.5 w-3.5" />
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
            <p className="mb-5 text-sm text-muted-foreground">{sorted ? `${sorted.length} pieces waiting for a new home` : "Finding pieces…"}</p>
            {!sorted ? (
              <ItemGridSkeleton />
            ) : sorted.length === 0 ? (
              <EmptyState title="Nothing here… yet" body="Try removing a filter or two. New pieces are listed every few minutes." action={<Button onClick={() => { setF({}); setQ(""); }}>Reset filters</Button>} />
            ) : (
              <ItemGrid items={sorted} />
            )}
          </section>
        </div>
      </div>
    </>
  );
}

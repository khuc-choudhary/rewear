"use client";
import { photoOf, photoUrls } from "@/lib/photos";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Coins, ImagePlus, Loader2, Mail, Phone, ShieldCheck, Sparkles, Trash2, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { ItemCard } from "@/components/items/item-card";
import { MODE_ICON } from "@/components/items/badges";
import { fireConfetti } from "@/components/motion/confetti";
import { Star } from "@/components/layout/doodles";
import { createItem, demoMe, type NewItemInput } from "@/lib/api";
import { getState } from "@/lib/store";
import { CATEGORIES, CITIES, CONDITIONS, GENDERS, MODES, RECOIN_RULES, SIZES } from "@/lib/constants";
import { ecoImpact } from "@/lib/eco";
import type { Item, Mode } from "@/lib/types";
import { cn, inr } from "@/lib/utils";

const STEPS = ["Photos", "Mode", "Details", "Price", "Preview"];

type Suggestion = { low: number; mid: number; high: number; tier: string; confidence: number };

const blank: NewItemInput = {
  title: "",
  brand: "",
  category: "kurti",
  gender: "Women",
  size: "M",
  condition: "Like New",
  mode: "resell",
  price: null,
  originalPrice: null,
  timesWorn: 1,
  material: "Cotton",
  description: "",
  city: "Ahmedabad",
  contactName: "",
  contactPhone: "",
  contactEmail: "",
};

/** 10-digit Indian mobile, optional +91 / 0 prefix, spaces or dashes allowed */
const cleanPhone = (p: string) => p.replace(/[\s-]/g, "").replace(/^(\+91|91|0)(?=\d{10}$)/, "");
const phoneOk = (p: string) => /^[6-9]\d{9}$/.test(cleanPhone(p));
const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());

export function ListClient() {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [form, setForm] = useState<NewItemInput>(blank);
  const [suggestion, setSuggestion] = useState<Suggestion | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [done, setDone] = useState<Item | null>(null);
  const [drag, setDrag] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const set = (p: Partial<NewItemInput>) => setForm((f) => ({ ...f, ...p }));

  // Prefill contact details saved from your last listing
  useEffect(() => {
    const p = getState().profile;
    if (p) setForm((f) => ({ ...f, contactName: p.name ?? "", contactPhone: p.phone ?? "", contactEmail: p.email ?? "", city: p.city ?? f.city }));
  }, []);

  const phoneFilled = form.contactPhone.trim().length > 0;
  const emailFilled = form.contactEmail.trim().length > 0;
  const contactValid =
    form.contactName.trim().length >= 2 &&
    (phoneFilled || emailFilled) &&
    (!phoneFilled || phoneOk(form.contactPhone)) &&
    (!emailFilled || emailOk(form.contactEmail));

  const addFiles = useCallback((list: FileList | null) => {
    if (!list) return;
    const imgs = Array.from(list).filter((f) => f.type.startsWith("image/")).slice(0, 5);
    setFiles((prev) => [...prev, ...imgs].slice(0, 5));
    imgs.forEach((f) => {
      const r = new FileReader();
      r.onload = () => setPreviews((p) => [...p, r.result as string].slice(0, 5));
      r.readAsDataURL(f);
    });
  }, []);

  const useSample = () => {
    setPreviews(photoUrls("i23"));
    setFiles([]);
    setForm((f) => ({ ...f, title: "Yellow Tiered Maxi Dress", brand: "Global Desi", category: "dress", size: "L", originalPrice: 2899, material: "Cotton", description: "Breezy tiered maxi with an embroidered neckline. Worn to a few brunches." }));
  };

  // Ask the price endpoint (heuristic now; swap in a vision model there)
  useEffect(() => {
    if (step !== 3) return;
    setSuggestion(null);
    const ctl = new AbortController();
    const t = setTimeout(() => {
      fetch("/api/price-suggest", { method: "POST", body: JSON.stringify({ brand: form.brand, originalPrice: form.originalPrice, condition: form.condition, category: form.category }), signal: ctl.signal })
        .then((r) => r.json())
        .then((s: Suggestion) => {
          setSuggestion(s);
          setForm((f) => ({ ...f, price: f.price ?? s.mid }));
        })
        .catch(() => {});
    }, 1800); // let the scanning animation breathe
    return () => {
      clearTimeout(t);
      ctl.abort();
    };
  }, [step, form.brand, form.originalPrice, form.condition, form.category]);

  const canNext = [previews.length > 0, true, form.title.trim().length > 2 && form.brand.trim().length > 0 && contactValid, form.mode !== "resell" || (form.price ?? 0) > 0, true][step];

  const go = (d: number) => {
    setDir(d);
    setStep((s) => Math.min(STEPS.length - 1, Math.max(0, s + d)));
  };

  const previewItem: Item = {
    ...form,
    id: "preview",
    price: form.mode === "resell" ? form.price : form.mode === "donate" ? 0 : null,
    images: previews.length ? previews : [photoOf("i05")],
    sellerId: "me",
    seller: { ...demoMe(), name: form.contactName || demoMe().name },
    contact: { name: form.contactName, phone: form.contactPhone || undefined, email: form.contactEmail || undefined },
    status: "available",
    createdAt: new Date().toISOString(),
    likes: 0,
    aspect: 0.8,
  };

  const publish = async () => {
    setPublishing(true);
    try {
      const item = await createItem({ ...form, contactPhone: form.contactPhone ? cleanPhone(form.contactPhone) : "", price: previewItem.price }, files, previews);
      setDone(item);
      fireConfetti();
      toast.success("Your piece is live!", { description: `+${RECOIN_RULES[form.mode]} ReCoins added to your wallet.` });
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setPublishing(false);
    }
  };

  if (done)
    return (
      <div className="container flex min-h-[80vh] max-w-3xl flex-col items-center justify-center pb-10 pt-36 text-center">
        <motion.div initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 200, damping: 14 }} className="grid h-24 w-24 place-items-center rounded-full bg-terracotta">
          <Check className="h-12 w-12 text-forest-950" />
        </motion.div>
        <h1 className="mt-8 font-display text-6xl">
          It’s <span className="italic">live!</span>
        </h1>
        <p className="mt-4 max-w-md text-muted-foreground">
          “{done.title}” is now in {MODES[done.mode].label}. You earned <strong className="text-foreground">+{RECOIN_RULES[done.mode]} ReCoins</strong> and saved about {ecoImpact(done).water.toLocaleString("en-IN")} L of water.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg">
            <Link href={`/item/${done.id}`}>View listing</Link>
          </Button>
          <Button size="lg" variant="outline" onClick={() => { setDone(null); setStep(0); setForm(blank); setPreviews([]); setFiles([]); }}>
            List another
          </Button>
        </div>
      </div>
    );

  return (
    <div className="container max-w-5xl pb-10 pt-32 md:pt-36">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[.25em] text-terracotta-700 dark:text-terracotta-300">List an item</p>
      <h1 className="font-display text-5xl md:text-6xl">
        Give it a <span className="italic">second</span> chapter
      </h1>

      {/* Stepper */}
      <ol className="mt-10 grid grid-cols-5 gap-2" aria-label="Progress">
        {STEPS.map((s, i) => (
          <li key={s} aria-current={i === step ? "step" : undefined}>
            <div className="h-1.5 overflow-hidden rounded-full bg-forest/10 dark:bg-cream/10">
              <motion.div className="h-full rounded-full bg-terracotta" initial={false} animate={{ width: i < step ? "100%" : i === step ? "50%" : "0%" }} transition={{ duration: 0.5 }} />
            </div>
            <span className={cn("mt-2 hidden text-xs sm:block", i <= step ? "font-semibold" : "text-muted-foreground")}>
              {i + 1}. {s}
            </span>
          </li>
        ))}
      </ol>

      <div className="relative mt-10 min-h-[480px]">
        <AnimatePresence mode="wait" custom={dir}>
          <motion.section
            key={step}
            custom={dir}
            variants={{ enter: (d: number) => ({ x: d * 60, opacity: 0 }), center: { x: 0, opacity: 1 }, exit: (d: number) => ({ x: d * -60, opacity: 0 }) }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            aria-labelledby={`step-${step}`}
          >
            <h2 id={`step-${step}`} className="sr-only">{STEPS[step]}</h2>

            {step === 0 && (
              <div>
                <label
                  onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
                  onDragLeave={() => setDrag(false)}
                  onDrop={(e) => { e.preventDefault(); setDrag(false); addFiles(e.dataTransfer.files); }}
                  className={cn("flex cursor-pointer flex-col items-center justify-center rounded-4xl border-2 border-dashed px-6 py-16 text-center transition", drag ? "border-terracotta bg-terracotta-100/50 dark:bg-terracotta/10" : "border-border hover:border-forest/40")}
                >
                  <motion.span animate={{ y: drag ? -8 : 0, rotate: drag ? -8 : 0 }} className="grid h-16 w-16 place-items-center rounded-2xl bg-butter text-forest-900">
                    <ImagePlus className="h-7 w-7" />
                  </motion.span>
                  <span className="mt-5 font-display text-3xl">Drop photos here</span>
                  <span className="mt-2 text-sm text-muted-foreground">or click to browse · up to 5 · natural light works best</span>
                  <input ref={inputRef} type="file" accept="image/*" multiple className="sr-only" onChange={(e) => addFiles(e.target.files)} />
                </label>
                <div className="mt-4 text-center">
                  <button onClick={useSample} className="text-sm underline underline-offset-4">No photos handy? Use a sample item</button>
                </div>
                {previews.length > 0 && (
                  <ul className="mt-8 grid grid-cols-3 gap-4 sm:grid-cols-5">
                    {previews.map((p, i) => (
                      <motion.li key={p.slice(-40) + i} layout initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="group relative overflow-hidden rounded-2xl">
                        <img src={p} alt={`Upload ${i + 1}`} className="aspect-[4/5] w-full object-cover" />
                        {i === 0 && <span className="absolute left-2 top-2 rounded-full bg-forest px-2 py-0.5 text-[10px] font-semibold text-cream">Cover</span>}
                        <button onClick={() => { setPreviews((ps) => ps.filter((_, k) => k !== i)); setFiles((fs) => fs.filter((_, k) => k !== i)); }} className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-cream/90 text-forest opacity-0 transition group-hover:opacity-100 focus:opacity-100" aria-label={`Remove photo ${i + 1}`}>
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </motion.li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {step === 1 && (
              <div className="grid gap-4 md:grid-cols-3" role="radiogroup" aria-label="Choose a mode">
                {(Object.keys(MODES) as Mode[]).map((m) => {
                  const Icon = MODE_ICON[m];
                  const on = form.mode === m;
                  return (
                    <motion.button
                      key={m}
                      role="radio"
                      aria-checked={on}
                      onClick={() => set({ mode: m })}
                      whileHover={{ y: -6 }}
                      whileTap={{ scale: 0.97 }}
                      className={cn("relative flex min-h-[280px] flex-col justify-between rounded-4xl p-7 text-left ring-4 transition-shadow", MODES[m].bg, "text-forest-950", on ? "ring-forest dark:ring-cream" : "ring-transparent")}
                    >
                      <span className="grid h-12 w-12 place-items-center rounded-full bg-forest-950/10">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span>
                        <span className="block font-display text-5xl">{MODES[m].label}</span>
                        <span className="mt-2 block text-sm opacity-85">{MODES[m].blurb}</span>
                        <span className="mt-4 inline-flex items-center gap-1 rounded-full bg-forest-950/10 px-3 py-1 text-xs font-semibold">
                          <Coins className="h-3.5 w-3.5" /> +{RECOIN_RULES[m]} ReCoins
                        </span>
                      </span>
                      <AnimatePresence>
                        {on && (
                          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="absolute right-6 top-6 grid h-9 w-9 place-items-center rounded-full bg-forest text-cream">
                            <Check className="h-5 w-5" />
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </motion.button>
                  );
                })}
              </div>
            )}

            {step === 2 && (
              <div className="grid gap-5 md:grid-cols-2">
                <div className="md:col-span-2">
                  <Label htmlFor="title">Title</Label>
                  <Input id="title" value={form.title} onChange={(e) => set({ title: e.target.value })} placeholder="e.g. Indigo block-print anarkali kurti" required />
                </div>
                <div>
                  <Label htmlFor="brand">Brand</Label>
                  <Input id="brand" value={form.brand} onChange={(e) => set({ brand: e.target.value })} placeholder="Fabindia, Zara, Handloom…" required />
                </div>
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select id="category" value={form.category} onChange={(e) => set({ category: e.target.value as NewItemInput["category"] })}>
                    {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </Select>
                </div>
                <div>
                  <Label htmlFor="gender">For</Label>
                  <Select id="gender" value={form.gender} onChange={(e) => set({ gender: e.target.value as NewItemInput["gender"] })}>
                    {GENDERS.map((g) => <option key={g}>{g}</option>)}
                  </Select>
                </div>
                <div>
                  <Label htmlFor="size">Size</Label>
                  <Select id="size" value={form.size} onChange={(e) => set({ size: e.target.value })}>
                    {SIZES.map((s) => <option key={s}>{s}</option>)}
                  </Select>
                </div>
                <fieldset className="md:col-span-2">
                  <legend className="mb-2 text-sm font-medium">Condition</legend>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {CONDITIONS.map((c) => (
                      <button key={c} type="button" aria-pressed={form.condition === c} onClick={() => set({ condition: c })} className={cn("rounded-2xl border px-3 py-3 text-sm font-medium transition", form.condition === c ? "border-forest bg-forest text-cream dark:border-cream dark:bg-cream dark:text-forest" : "border-border hover:border-forest/40")}>
                        {c}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <div>
                  <Label htmlFor="worn">Times worn</Label>
                  <Input id="worn" type="number" min={0} value={form.timesWorn} onChange={(e) => set({ timesWorn: +e.target.value })} />
                </div>
                <div>
                  <Label htmlFor="orig">Original price (₹, optional)</Label>
                  <Input id="orig" type="number" min={0} value={form.originalPrice ?? ""} onChange={(e) => set({ originalPrice: e.target.value ? +e.target.value : null })} placeholder="Helps the AI price it" />
                </div>
                <div>
                  <Label htmlFor="material">Material</Label>
                  <Input id="material" value={form.material} onChange={(e) => set({ material: e.target.value })} />
                </div>
                <div>
                  <Label htmlFor="city">City</Label>
                  <Select id="city" value={form.city} onChange={(e) => set({ city: e.target.value })}>
                    {CITIES.map((c) => <option key={c}>{c}</option>)}
                  </Select>
                </div>
                <div className="md:col-span-2">
                  <Label htmlFor="desc">Description</Label>
                  <Textarea id="desc" value={form.description} onChange={(e) => set({ description: e.target.value })} placeholder="Fit, flaws, the story behind it…" />
                </div>

                <fieldset className="rounded-4xl border border-border bg-card p-5 md:col-span-2 md:p-6">
                  <legend className="px-2 font-display text-2xl">Your contact details</legend>
                  <p className="mb-5 flex items-start gap-2 text-sm text-muted-foreground">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest-500 dark:text-sage" aria-hidden />
                    Buyers and swappers will see these on your listing so they can contact you directly. Add a phone number, an email, or both.
                  </p>
                  <div className="grid gap-4 md:grid-cols-3">
                    <div>
                      <Label htmlFor="cname">Your name *</Label>
                      <Input id="cname" required autoComplete="name" value={form.contactName} onChange={(e) => set({ contactName: e.target.value })} placeholder="e.g. Khushi" />
                    </div>
                    <div>
                      <Label htmlFor="cphone">Phone / WhatsApp</Label>
                      <div className="relative">
                        <Phone className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
                        <Input id="cphone" type="tel" inputMode="tel" autoComplete="tel" value={form.contactPhone} onChange={(e) => set({ contactPhone: e.target.value })} placeholder="98765 43210" className="pl-10" aria-invalid={phoneFilled && !phoneOk(form.contactPhone)} aria-describedby="cphone-err" />
                      </div>
                      {phoneFilled && !phoneOk(form.contactPhone) && <p id="cphone-err" className="mt-1.5 text-xs text-terracotta-700 dark:text-terracotta-300">Enter a valid 10-digit mobile number</p>}
                    </div>
                    <div>
                      <Label htmlFor="cemail">Email</Label>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
                        <Input id="cemail" type="email" autoComplete="email" value={form.contactEmail} onChange={(e) => set({ contactEmail: e.target.value })} placeholder="you@gmail.com" className="pl-10" aria-invalid={emailFilled && !emailOk(form.contactEmail)} aria-describedby="cemail-err" />
                      </div>
                      {emailFilled && !emailOk(form.contactEmail) && <p id="cemail-err" className="mt-1.5 text-xs text-terracotta-700 dark:text-terracotta-300">Enter a valid email address</p>}
                    </div>
                  </div>
                  {!phoneFilled && !emailFilled && <p className="mt-3 text-xs text-muted-foreground">* Add at least a phone number or an email to continue.</p>}
                </fieldset>
              </div>
            )}

            {step === 3 && (
              <div className="grid items-start gap-8 md:grid-cols-[320px_1fr]">
                <div className="relative overflow-hidden rounded-4xl">
                  <img src={previewItem.images[0]} alt="Your cover photo" className="aspect-[4/5] w-full object-cover" />
                  {!suggestion && (
                    <>
                      <motion.div className="absolute inset-x-0 h-24 bg-gradient-to-b from-transparent via-butter/70 to-transparent" initial={{ top: "-20%" }} animate={{ top: "100%" }} transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }} />
                      <div className="absolute inset-0 grid place-items-center bg-forest-950/20">
                        <span className="flex items-center gap-2 rounded-full bg-cream px-4 py-2 text-sm font-medium text-forest">
                          <Loader2 className="h-4 w-4 animate-spin" /> Reading brand & condition…
                        </span>
                      </div>
                    </>
                  )}
                </div>
                <div aria-live="polite">
                  {!suggestion ? (
                    <div className="space-y-3">
                      {["Detecting fabric & category", `Matching “${form.brand || "brand"}” resale data`, "Adjusting for condition"].map((t, i) => (
                        <motion.p key={t} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.5 }} className="flex items-center gap-2 text-muted-foreground">
                          <Sparkles className="h-4 w-4 text-terracotta" /> {t}
                        </motion.p>
                      ))}
                    </div>
                  ) : form.mode === "resell" ? (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                      <p className="flex items-center gap-2 text-sm font-semibold text-terracotta-700 dark:text-terracotta-300">
                        <Wand2 className="h-4 w-4" /> AI-suggested price · {Math.round(suggestion.confidence * 100)}% confidence
                      </p>
                      <p className="mt-3 font-display text-7xl">{inr(form.price ?? suggestion.mid)}</p>
                      <p className="mt-2 text-sm text-muted-foreground">
                        Similar {form.condition.toLowerCase().replace(" ", "-")} {CATEGORIES.find((c) => c.value === form.category)?.label.toLowerCase()} sell for {inr(suggestion.low)}–{inr(suggestion.high)}.
                      </p>
                      <div className="mt-8">
                        <Slider min={Math.round(suggestion.low * 0.5)} max={Math.round(suggestion.high * 1.6)} step={50} value={[form.price ?? suggestion.mid]} onValueChange={(v) => set({ price: v[0] })} aria-label="Your price" />
                        <div className="mt-3 grid grid-cols-3 gap-2">
                          {(["low", "mid", "high"] as const).map((k) => (
                            <button key={k} onClick={() => set({ price: suggestion[k] })} className={cn("rounded-2xl border p-3 text-left transition", form.price === suggestion[k] ? "border-terracotta bg-terracotta-100 text-forest-900" : "border-border")}>
                              <span className="block text-xs capitalize text-muted-foreground">{k === "low" ? "Sell fast" : k === "mid" ? "Recommended" : "Hold out"}</span>
                              <span className="font-semibold">{inr(suggestion[k])}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                      <p className="text-sm font-semibold text-terracotta-700 dark:text-terracotta-300">Estimated resale value</p>
                      <p className="mt-3 font-display text-7xl">{inr(suggestion.mid)}</p>
                      <p className="mt-3 max-w-md text-muted-foreground">
                        {form.mode === "swap" ? "We’ll show your piece to people with items of similar value, for fairer swaps." : "That’s the value you’re gifting. Thank you! Donations earn the most ReCoins."}
                      </p>
                      <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-butter px-4 py-2 font-semibold text-forest-900">
                        <Coins className="h-4 w-4" /> You’ll earn +{RECOIN_RULES[form.mode]} ReCoins
                      </p>
                    </motion.div>
                  )}
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="grid items-start gap-10 md:grid-cols-[300px_1fr]">
                <div className="relative">
                  <ItemCard item={previewItem} />
                  <Star className="absolute -right-4 -top-4 h-10 w-10 animate-spin-slow text-terracotta" />
                </div>
                <div>
                  <h3 className="font-display text-4xl">Looking good!</h3>
                  <dl className="mt-6 divide-y divide-border rounded-3xl border border-border bg-card">
                    {[
                      ["Mode", MODES[form.mode].label],
                      ["Price", form.mode === "resell" ? inr(form.price ?? 0) : form.mode === "swap" ? "Swap only" : "Free"],
                      ["Size · Condition", `${form.size} · ${form.condition}`],
                      ["Pickup city", form.city],
                      ["Contact", [form.contactName, form.contactPhone && cleanPhone(form.contactPhone), form.contactEmail].filter(Boolean).join(" · ")],
                      ["Eco impact", `${ecoImpact(previewItem).water.toLocaleString("en-IN")} L water · ${ecoImpact(previewItem).co2} kg CO₂`],
                      ["ReCoins", `+${RECOIN_RULES[form.mode]}`],
                    ].map(([k, v]) => (
                      <div key={k} className="flex justify-between gap-4 px-5 py-3.5 text-sm">
                        <dt className="text-muted-foreground">{k}</dt>
                        <dd className="font-medium">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            )}
          </motion.section>
        </AnimatePresence>
      </div>

      <div className="mt-10 flex items-center justify-between border-t border-border pt-6">
        <Button variant="ghost" onClick={() => go(-1)} disabled={step === 0}>
          <ArrowLeft /> Back
        </Button>
        {step < STEPS.length - 1 ? (
          <Button onClick={() => go(1)} disabled={!canNext} size="lg">
            Continue <ArrowRight />
          </Button>
        ) : (
          <Button onClick={publish} disabled={publishing} size="lg" variant="accent">
            {publishing ? <Loader2 className="animate-spin" /> : <Sparkles />} Publish listing
          </Button>
        )}
      </div>
    </div>
  );
}

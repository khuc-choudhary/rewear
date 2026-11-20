"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Check, Droplets, Leaf, Mail, MapPin, MessageCircle, Pencil, Phone, Repeat2, Ruler, Shirt, ShoppingBag, Star as StarIcon, Tag, Gift, Wind } from "lucide-react";
import { toast } from "sonner";
import { ConditionBadge, ModeChip } from "@/components/items/badges";
import { HeartButton } from "@/components/items/heart-button";
import { ItemCard, PriceTag } from "@/components/items/item-card";
import { Magnetic } from "@/components/motion/magnetic";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { EmptyState } from "@/components/layout/empty-state";
import { claimDonation, currentUserId, getItem, likeSwap, placeOrder, startConversation } from "@/lib/api";
import { useRouter } from "next/navigation";
import { ecoImpact } from "@/lib/eco";
import { ITEMS } from "@/lib/mock";
import { useDemo } from "@/lib/store";
import { fireConfetti } from "@/components/motion/confetti";
import type { Item } from "@/lib/types";
import { cn, initials, inr, timeAgo } from "@/lib/utils";

function ZoomImage({ src, alt }: { src: string; alt: string }) {
  const [origin, setOrigin] = useState("50% 50%");
  const [zoom, setZoom] = useState(false);
  return (
    <div
      className="relative aspect-[4/5] cursor-zoom-in overflow-hidden rounded-4xl bg-muted"
      onPointerEnter={() => setZoom(true)}
      onPointerLeave={() => setZoom(false)}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
      }}
      data-cursor="view"
    >
      <AnimatePresence mode="wait">
        <motion.img
          key={src}
          src={src}
          alt={alt}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: zoom ? 2 : 1 }}
          exit={{ opacity: 0 }}
          transition={{ opacity: { duration: 0.4 }, scale: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } }}
          style={{ transformOrigin: origin }}
          className="h-full w-full object-cover"
        />
      </AnimatePresence>
      <span className="pointer-events-none absolute bottom-4 left-4 hidden rounded-full bg-cream/90 [@media(hover:hover)]:block px-3 py-1.5 text-xs font-medium text-forest">Hover to zoom</span>
    </div>
  );
}

function SwapDialog({ item, open, onOpenChange }: { item: Item; open: boolean; onOpenChange: (o: boolean) => void }) {
  const mine = useDemo((s) => s.myItems);
  const options = mine.filter((i) => i.status === "available");
  const [pick, setPick] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogTitle>Offer a swap</DialogTitle>
        <DialogDescription>Pick one of your pieces to offer for “{item.title}”. If they like it back, it’s a match.</DialogDescription>
        <div className="mt-6 grid grid-cols-3 gap-3">
          {options.map((o) => (
            <button key={o.id} onClick={() => setPick(o.id)} aria-pressed={pick === o.id} className={cn("relative overflow-hidden rounded-2xl ring-2 transition", pick === o.id ? "ring-terracotta" : "ring-transparent hover:ring-forest/20")}>
              <img src={o.images[0]} alt={o.title} className="aspect-[4/5] w-full object-cover" />
              <span className="block truncate p-2 text-left text-xs">{o.title}</span>
              {pick === o.id && <Check className="absolute right-2 top-2 h-6 w-6 rounded-full bg-terracotta p-1 text-forest-950" />}
            </button>
          ))}
          <Link href="/list" className="grid aspect-[4/5] place-items-center rounded-2xl border-2 border-dashed border-border text-center text-xs text-muted-foreground">
            + List something new
          </Link>
        </div>
        <Button
          className="mt-6 w-full"
          variant="butter"
          size="lg"
          disabled={!pick || busy}
          onClick={async () => {
            setBusy(true);
            try {
              const m = await likeSwap(item, pick!);
              onOpenChange(false);
              if (m) {
                fireConfetti();
                toast.success("It’s a match! 🎉", { description: `${m.other.name.split(" ")[0]} liked your piece too. Say hi in chat.`, action: { label: "Open chat", onClick: () => (window.location.href = "/chat") } });
              } else toast("Swap offer sent", { description: "We’ll ping you the moment they like one of your pieces." });
            } catch (e) {
              toast.error((e as Error).message);
            } finally {
              setBusy(false);
            }
          }}
        >
          <Repeat2 /> Send swap offer
        </Button>
      </DialogContent>
    </Dialog>
  );
}

export function ItemClient({ id }: { id: string }) {
  const [item, setItem] = useState<Item | null | undefined>(undefined);
  const [active, setActive] = useState(0);
  const [swapOpen, setSwapOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const claimed = useDemo((s) => s.claimed);
  const top = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const [myId, setMyId] = useState<string | null>(null);

  useEffect(() => {
    getItem(id).then(setItem);
    currentUserId().then(setMyId);
  }, [id]);

  if (item === undefined)
    return (
      <div className="container grid gap-10 pt-32 md:grid-cols-2">
        <Skeleton className="aspect-[4/5] w-full" />
        <div className="space-y-4">
          <Skeleton className="h-6 w-24 rounded-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-10 w-40" />
          <Skeleton className="h-40 w-full" />
        </div>
      </div>
    );
  if (item === null)
    return (
      <div className="container max-w-2xl pt-40">
        <EmptyState title="This piece has moved on" body="It may have been sold, swapped or claimed. Plenty more where that came from!" action={<Button asChild><Link href="/explore">Keep exploring</Link></Button>} />
      </div>
    );

  const eco = ecoImpact(item);
  const isClaimed = claimed.includes(item.id) || item.status !== "available";
  const similar = ITEMS.filter((i) => i.id !== item.id && (i.category === item.category || i.mode === item.mode)).slice(0, 4);
  const seller = item.seller;
  const isMine = !!myId && item.sellerId === myId;
  const contact = item.contact;
  const sellerName = contact?.name || seller?.name || "Seller";
  const waText = encodeURIComponent(`Hi ${sellerName.split(" ")[0]}! I saw your “${item.title}” on ReWear. Is it still available?`);

  const primary = async () => {
    if (item.mode === "swap") return setSwapOpen(true);
    setBusy(true);
    try {
      if (item.mode === "donate") {
        await claimDonation(item.id, { type: "self" });
        fireConfetti();
        toast.success("Claimed! It’s yours 💚", { description: "The donor has been notified. Coordinate pickup in chat." });
      } else {
        await placeOrder(item);
        toast.success("Order placed", { description: `${inr(item.price ?? 0)} · secure ReWear payment. Track it in your dashboard.` });
      }
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const ModeIcon = { resell: ShoppingBag, swap: Repeat2, donate: Gift }[item.mode];
  const btnVariant = { resell: "accent", swap: "butter", donate: "sage" }[item.mode] as "accent" | "butter" | "sage";
  const btnLabel = { resell: "Buy now", swap: "Offer swap", donate: "Claim for free" }[item.mode];

  return (
    <div ref={top} className="pt-28 md:pt-32">
      <div className="container">
        <Link href="/explore" className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to explore
        </Link>
        <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          {/* Gallery */}
          <div className="flex flex-col-reverse gap-4 md:flex-row">
            <div className="flex gap-3 md:flex-col" role="tablist" aria-label="Photos">
              {item.images.map((src, i) => (
                <button key={src} role="tab" aria-selected={active === i} aria-label={`Photo ${i + 1}`} onClick={() => setActive(i)} className={cn("w-20 overflow-hidden rounded-2xl ring-2 transition md:w-24", active === i ? "ring-terracotta" : "ring-transparent opacity-70 hover:opacity-100")}>
                  <img src={src} alt="" className="aspect-[4/5] w-full object-cover" />
                </button>
              ))}
            </div>
            <div className="flex-1">
              <ZoomImage src={item.images[active]} alt={`${item.title}, photo ${active + 1}`} />
            </div>
          </div>

          {/* Info */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className="flex flex-wrap items-center gap-2">
              <ModeChip mode={item.mode} />
              <ConditionBadge condition={item.condition} />
              <span className="text-xs text-muted-foreground">Listed {timeAgo(item.createdAt)}</span>
            </div>
            <h1 className="mt-4 font-display text-5xl leading-[1] md:text-6xl">{item.title}</h1>
            <div className="mt-4 flex items-center gap-4 text-2xl">
              <PriceTag item={item} />
              {item.mode === "resell" && item.originalPrice && item.price != null && (
                <span className="rounded-full bg-terracotta-100 px-2.5 py-1 text-xs font-semibold text-terracotta-800">{Math.round((1 - item.price / item.originalPrice) * 100)}% off retail</span>
              )}
            </div>

            <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[
                { icon: Ruler, k: "Size", v: item.size },
                { icon: Tag, k: "Brand", v: item.brand },
                { icon: Shirt, k: "Times worn", v: item.timesWorn === 0 ? "Never" : `${item.timesWorn}×` },
                { icon: Wind, k: "Material", v: item.material },
                { icon: MapPin, k: "City", v: item.city },
                { icon: StarIcon, k: "For", v: item.gender },
              ].map((d) => (
                <div key={d.k} className="rounded-2xl border border-border bg-card p-3.5">
                  <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <d.icon className="h-3.5 w-3.5" aria-hidden /> {d.k}
                  </dt>
                  <dd className="mt-1 truncate text-sm font-semibold">{d.v}</dd>
                </div>
              ))}
            </dl>

            <p className="mt-6 leading-relaxed text-muted-foreground">{item.description}</p>

            {isMine ? (
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl border-2 border-dashed border-forest/20 p-5 dark:border-cream/20">
                <div>
                  <p className="font-semibold">This is your listing</p>
                  <p className="text-sm text-muted-foreground">Buyers will contact you on the details below. Manage it from your dashboard.</p>
                </div>
                <Button asChild variant="outline">
                  <Link href="/dashboard">
                    <Pencil /> Manage
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Magnetic className="flex-1">
                  <Button size="lg" variant={btnVariant} className="w-full" onClick={primary} disabled={busy || (item.mode === "donate" && isClaimed)}>
                    <ModeIcon /> {item.mode === "donate" && isClaimed ? "Claimed" : btnLabel}
                  </Button>
                </Magnetic>
                <HeartButton itemId={item.id} className="h-14 w-14 border border-border" />
                <Button
                  size="lg"
                  variant="outline"
                  className="h-14"
                  onClick={async () => {
                    try {
                      router.push(`/chat?c=${await startConversation(item)}`);
                    } catch (e) {
                      toast.error((e as Error).message);
                    }
                  }}
                >
                  <MessageCircle /> Chat
                </Button>
              </div>
            )}

            {/* Direct contact */}
            {contact && (contact.phone || contact.email) && (
              <div className="mt-6 rounded-3xl bg-butter-100 p-5 text-forest-900 dark:bg-forest-900 dark:text-cream">
                <p className="text-xs font-semibold uppercase tracking-[.2em] opacity-70">{isMine ? "Your contact details (shown to buyers)" : `Contact ${sellerName.split(" ")[0]} directly`}</p>
                <dl className="mt-3 space-y-1.5 text-sm">
                  {contact.phone && (
                    <div className="flex items-center gap-2">
                      <dt className="sr-only">Phone</dt>
                      <Phone className="h-4 w-4" aria-hidden />
                      <dd className="font-semibold">+91 {contact.phone.replace(/(\d{5})(\d{5})/, "$1 $2")}</dd>
                    </div>
                  )}
                  {contact.email && (
                    <div className="flex items-center gap-2">
                      <dt className="sr-only">Email</dt>
                      <Mail className="h-4 w-4" aria-hidden />
                      <dd className="break-all font-semibold">{contact.email}</dd>
                    </div>
                  )}
                </dl>
                {!isMine && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {contact.phone && (
                      <>
                        <Button asChild size="sm" className="!bg-[#1F3D2B] !text-cream">
                          <a href={`tel:+91${contact.phone}`}>
                            <Phone /> Call
                          </a>
                        </Button>
                        <Button asChild size="sm" className="!bg-[#25D366] !text-[#0A140E] hover:!bg-[#3ee07b]">
                          <a href={`https://wa.me/91${contact.phone}?text=${waText}`} target="_blank" rel="noopener noreferrer">
                            <MessageCircle /> WhatsApp
                          </a>
                        </Button>
                      </>
                    )}
                    {contact.email && (
                      <Button asChild size="sm" variant="outline" className="border-forest/25 dark:border-cream/25">
                        <a href={`mailto:${contact.email}?subject=${encodeURIComponent(`ReWear: ${item.title}`)}&body=${waText}`}>
                          <Mail /> Email
                        </a>
                      </Button>
                    )}
                  </div>
                )}
                <p className="mt-3 text-xs opacity-70">Tip: meet in a public place and check the item before paying.</p>
              </div>
            )}

            {/* Eco impact */}
            <div className="mt-8 flex items-center gap-5 rounded-3xl bg-sage-100 p-5 text-forest-900 dark:bg-forest-900 dark:text-cream">
              <Leaf className="h-8 w-8 shrink-0 text-forest-500 dark:text-sage" aria-hidden />
              <p className="text-sm">
                Rewearing this saves about <strong className="inline-flex items-center gap-1"><Droplets className="h-3.5 w-3.5" />{eco.water.toLocaleString("en-IN")} L of water</strong> and <strong>{eco.co2} kg CO₂</strong> compared with buying new.
              </p>
            </div>

            {/* Seller */}
            {seller && (
              <div className="mt-6 flex items-center justify-between gap-4 rounded-3xl border border-border bg-card p-5">
                <div className="flex items-center gap-4">
                  <span className="grid h-14 w-14 place-items-center rounded-full text-lg font-semibold text-cream" style={{ background: seller.tone }}>
                    {initials(sellerName)}
                  </span>
                  <div>
                    <p className="font-semibold">
                      {sellerName} {isMine && <span className="ml-1 rounded-full bg-sage px-2 py-0.5 text-xs font-medium text-forest-900">You</span>}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      ★ {seller.rating.toFixed(1)} · {seller.rehomed} items rehomed · {seller.city}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">{seller.bio}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <section className="mt-28" aria-labelledby="similar">
          <h2 id="similar" className="mb-8 font-display text-4xl md:text-5xl">
            You might <span className="italic">also</span> love
          </h2>
          <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
            {similar.map((s) => (
              <ItemCard key={s.id} item={{ ...s, aspect: 0.8 }} />
            ))}
          </div>
        </section>
      </div>
      <SwapDialog item={item} open={swapOpen} onOpenChange={setSwapOpen} />
    </div>
  );
}

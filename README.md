<p align="center"><img src="public/logo.svg" alt="ReWear logo" width="220"></p>

<h1 align="center">ReWear: Resell · Swap · Donate pre-loved clothes</h1>

<p align="center">
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-14-1F3D2B?logo=nextdotjs">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-1F3D2B?logo=typescript">
  <img alt="Tailwind" src="https://img.shields.io/badge/Tailwind_CSS-3-D9734E?logo=tailwindcss">
  <img alt="Supabase" src="https://img.shields.io/badge/Supabase-Auth_·_DB_·_Realtime-A8B89A?logo=supabase">
</p>

<p align="center"><b>Live demo:</b> <a href="https://rewear-murex-eight.vercel.app">rewear-murex-eight.vercel.app</a></p>

An earthy-editorial marketplace where people give clothes a second life.
Built with **Next.js 14 (App Router) · TypeScript · Tailwind · shadcn/ui-style components · Framer Motion · GSAP ScrollTrigger · Lenis · Supabase**.

> **Runs instantly in demo mode.** Without Supabase keys the app uses realistic Indian-context mock data
> (kurtis, sarees, lehengas, ₹ prices, Ahmedabad/Mumbai/Delhi…) and a local store, so every page is clickable.
> Add Supabase keys and the same UI switches to real auth, database, storage and realtime chat.

---

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
```

Production build: `npm run build && npm start`

## Connect Supabase (real mode)

1. Create a project at supabase.com.
2. **SQL Editor →** paste and run `supabase/schema.sql` (tables, triggers, RLS, storage bucket, realtime).
3. **Authentication → Providers → Google:** enable it and add your Google OAuth client ID/secret.
   Add `http://localhost:3000/auth/callback` (and your production URL) to the redirect URLs.
4. Copy `.env.example` to `.env.local` and fill in:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
   ```
5. Restart `npm run dev`. `/dashboard`, `/list`, `/chat` and `/swap` now require login (see `src/middleware.ts`).

## Pages

| Route | What it does |
|---|---|
| `/` | Hero with masked headline reveal, mouse-parallax floating cards, dual marquee; bento "3 ways" section (GSAP scale/rotate on scroll); pinned "How it works"; trending carousel; eco-impact count-up; testimonials; CTA |
| `/explore` | Resell / Swap / Donate tabs, filters (category, gender, size, condition, city, price), sort, masonry grid, skeleton shimmer, empty state |
| `/item/[id]` | Gallery with hover zoom, condition badge, size/brand/times worn, eco-impact, seller card, **Buy / Offer Swap / Claim for Free** |
| `/list` | 5-step animated form: photos (drag & drop) → mode → details → AI-suggested price → preview → publish (+ReCoins, confetti) |
| `/swap` | Tinder-style drag cards (←/→ keys too, undo), "It's a Match!" modal + confetti, matches list |
| `/donate` | Free items + NGO doorstep pickup booking |
| `/dashboard` | Eco-impact meter, listings, matches, orders, chats, ReCoins wallet |
| `/chat` | Realtime chat (Supabase Realtime), typing indicator, quick replies |
| `/login` | Google sign-in |

## Design system

- **Fonts:** Instrument Serif (display, with italics for emphasis) + Inter, self-hosted via `@fontsource`.
- **Colours** (`tailwind.config.ts`): cream `#F5F0E8`, forest `#1F3D2B`, terracotta `#D9734E`, sage `#A8B89A`, butter `#F2D58A`.
  Mode colours: Resell = terracotta, Swap = butter, Donate = sage (`src/lib/constants.ts`).
- **Contrast:** terracotta and sage are used as *backgrounds* with forest text. For terracotta *text* on cream, `terracotta-700` (#A9502F) is used so it passes WCAG AA.
- Grain overlay (`.grain` in `globals.css`), glass navbar, `rounded-3xl/4xl` cards, blob shapes, hand-drawn doodles (`components/layout/doodles.tsx`).
- Dark mode via `next-themes` (toggle in the navbar).

## Motion map

| Effect | Where |
|---|---|
| Lenis smooth scroll synced to GSAP ticker | `components/motion/smooth-scroll.tsx` |
| Custom cursor (grows to "View"/"Drag" over cards) | `components/motion/cursor.tsx` |
| Magnetic buttons | `components/motion/magnetic.tsx` |
| Word mask slide-up reveals | `components/motion/reveal.tsx` |
| Count-up numbers (ScrollTrigger) | `components/motion/count-up.tsx` |
| 3D tilt + glare + 2nd-photo swap + heart burst | `components/items/item-card.tsx`, `heart-button.tsx` |
| Page transitions | `app/template.tsx` |
| Pinned section / scrubbed reveals | `components/landing/how-it-works.tsx`, `ways-bento.tsx`, `impact.tsx` |

All motion respects `prefers-reduced-motion`.

## Data model (`supabase/schema.sql`)

`profiles` (users) · `items` (mode resell|swap|donate, price, size, condition, images[], status) · `wishlist` · `swap_likes` · `matches` · `conversations` · `messages` · `donations_claims` · `orders` · `recoins_transactions`

Database triggers do the bookkeeping:
- a **mutual swap like** creates a `match`, opens a conversation, and gives both users +30 ReCoins
- listing an item: +10 (resell) / +30 (swap) / +50 (donate) ReCoins
- a claimed donation marks the item `claimed` and rewards the donor; an order marks it `sold`
- new users get a 200 ReCoins welcome bonus; `profiles.recoins` mirrors the ledger

## AI price suggestion

`POST /api/price-suggest` returns `{ low, mid, high, tier, confidence }`. It currently uses a transparent heuristic
(brand tier × condition × category baseline, `src/lib/eco.ts`). To use a vision model, call it inside that route
with the cover photo URL and keep the same response shape.

## Eco-impact

Per-category production footprints (water litres, kg CO₂) are in `src/lib/eco.ts`. Re-wearing an item is
credited with 80% of a new garment's footprint. These are order-of-magnitude estimates, not certified figures.

## Product photos

Item photos are real clothing photos hot-linked from **Unsplash** (free to use under the
[Unsplash License](https://unsplash.com/license)); the photo IDs live in `src/lib/seed.json` (`photo` field) and URLs are
built in `src/lib/photos.ts`. The 2nd gallery photo is a zoomed "detail" crop of the same photo.
If a photo can't load (offline, blocked network), the generated illustration in `public/items/` is shown automatically
(`components/layout/photo-fallback.tsx`). To use your own photos, put them in `public/` and point `photoUrls` at them.
Real user uploads go to the `item-images` Supabase bucket.

## Project structure

```
src/
  app/                 routes (landing, explore, item/[id], list, swap, donate, dashboard, chat, login, auth/callback, api)
  components/
    landing/           hero, bento, how-it-works, trending, impact, testimonials + CTA
    items/             item card, grid, badges, heart button
    motion/            lenis, cursor, magnetic, reveals, marquee, count-up, confetti
    layout/            navbar, footer, doodles, providers, empty state
    ui/                shadcn-style button, input, tabs, slider, dialog, skeleton, badge
  lib/                 api (demo ⇄ Supabase), store (demo state), mock data, eco maths, types
supabase/schema.sql
```

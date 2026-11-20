"use client";
/**
 * Data layer. Every function works in two modes:
 *  - LIVE  (Supabase env vars set): real auth, Postgres, Storage and Realtime.
 *  - DEMO  (no env vars): mock data + the local demo store, so the UI is fully clickable.
 */
import { getSupabase } from "./supabase/client";
import { DEMO_ME, ITEMS, itemById, userById } from "./mock";
import { getState, setState } from "./store";
import { RECOIN_RULES } from "./constants";
import type { Filters, Item, Match, Message, Profile } from "./types";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const uid = () => Math.random().toString(36).slice(2, 10);

/* ----------------------------- row mappers ----------------------------- */
/* Supabase rows are untyped here; generate types with `supabase gen types` for stricter checks. */
export const toProfile = (r: any): Profile => ({
  id: r.id,
  name: r.full_name ?? "ReWear member",
  city: r.city ?? "",
  rating: Number(r.rating ?? 5),
  rehomed: r.items_rehomed ?? 0,
  joined: (r.created_at ?? "").slice(0, 7),
  tone: "#1F3D2B",
  bio: r.bio ?? "",
  avatarUrl: r.avatar_url,
  recoins: r.recoins ?? 0,
});

export const toItem = (r: any): Item => ({
  id: r.id,
  title: r.title,
  brand: r.brand ?? "",
  category: r.category,
  gender: r.gender,
  size: r.size,
  condition: r.condition,
  mode: r.mode,
  price: r.price,
  originalPrice: r.original_price,
  city: r.city,
  timesWorn: r.times_worn ?? 0,
  images: r.images ?? [],
  material: r.material ?? "",
  description: r.description ?? "",
  sellerId: r.owner_id,
  seller: r.owner ? toProfile(r.owner) : undefined,
  status: r.status,
  contact: r.contact_name ? { name: r.contact_name, phone: r.contact_phone ?? undefined, email: r.contact_email ?? undefined } : undefined,
  createdAt: r.created_at,
  likes: r.likes_count ?? 0,
  aspect: 0.8,
});

/* ------------------------------- auth ---------------------------------- */
/** Demo-mode "me": the sample account, renamed with whatever the user saved while listing. */
export function demoMe(): Profile {
  const p = getState().profile;
  return p ? { ...DEMO_ME, name: p.name || DEMO_ME.name, city: p.city || DEMO_ME.city } : DEMO_ME;
}

/** In demo mode your own items always show your current saved name. */
function withMe(item: Item): Item {
  return item.sellerId === "me" ? { ...item, seller: demoMe() } : item;
}

/** id of the signed-in user ("me" in demo mode), or null when signed out. */
export async function currentUserId(): Promise<string | null> {
  const sb = getSupabase();
  if (!sb) return "me";
  const { data } = await sb.auth.getUser();
  return data.user?.id ?? null;
}

export async function getCurrentUser(): Promise<Profile | null> {
  const sb = getSupabase();
  if (!sb) return demoMe();
  const { data } = await sb.auth.getUser();
  if (!data.user) return null;
  const { data: p } = await sb.from("profiles").select("*").eq("id", data.user.id).single();
  return p ? toProfile(p) : { ...DEMO_ME, id: data.user.id, name: data.user.user_metadata.full_name ?? data.user.email ?? "You" };
}

export async function signInWithGoogle(next = "/dashboard") {
  const sb = getSupabase();
  if (!sb) return { demo: true };
  const { error } = await sb.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
  });
  if (error) throw error;
  return { demo: false };
}

export async function signOut() {
  await getSupabase()?.auth.signOut();
}

/* ------------------------------- items --------------------------------- */
function applyFilters(items: Item[], f: Filters) {
  return items.filter((it) => {
    if (f.mode && f.mode !== "all" && it.mode !== f.mode) return false;
    if (f.q) {
      const q = f.q.toLowerCase();
      if (![it.title, it.brand, it.category, it.city].some((s) => s.toLowerCase().includes(q))) return false;
    }
    if (f.sizes?.length && !f.sizes.includes(it.size)) return false;
    if (f.genders?.length && !f.genders.includes(it.gender)) return false;
    if (f.categories?.length && !f.categories.includes(it.category)) return false;
    if (f.conditions?.length && !f.conditions.includes(it.condition)) return false;
    if (f.cities?.length && !f.cities.includes(it.city)) return false;
    if (f.price && it.mode === "resell" && it.price != null && (it.price < f.price[0] || it.price > f.price[1])) return false;
    return true;
  });
}

export async function listItems(f: Filters = {}): Promise<Item[]> {
  const sb = getSupabase();
  if (!sb) {
    await sleep(450); // let skeletons shimmer
    return applyFilters(ITEMS, f);
  }
  let q = sb.from("items").select("*, owner:profiles(*)").eq("status", "available").order("created_at", { ascending: false });
  if (f.mode && f.mode !== "all") q = q.eq("mode", f.mode);
  if (f.q) q = q.or(`title.ilike.%${f.q}%,brand.ilike.%${f.q}%`);
  if (f.sizes?.length) q = q.in("size", f.sizes);
  if (f.genders?.length) q = q.in("gender", f.genders);
  if (f.categories?.length) q = q.in("category", f.categories);
  if (f.conditions?.length) q = q.in("condition", f.conditions);
  if (f.cities?.length) q = q.in("city", f.cities);
  if (f.price && f.mode === "resell") q = q.gte("price", f.price[0]).lte("price", f.price[1]);
  const { data, error } = await q.limit(60);
  if (error) throw error;
  return (data ?? []).map(toItem);
}

export async function getItem(id: string): Promise<Item | null> {
  const sb = getSupabase();
  if (!sb) {
    const it = getState().myItems.find((i) => i.id === id) ?? itemById(id);
    return it ? withMe(it) : null;
  }
  const { data } = await sb.from("items").select("*, owner:profiles(*)").eq("id", id).single();
  return data ? toItem(data) : null;
}

export interface NewItemInput {
  title: string;
  brand: string;
  category: Item["category"];
  gender: Item["gender"];
  size: string;
  condition: Item["condition"];
  mode: Item["mode"];
  price: number | null;
  originalPrice: number | null;
  timesWorn: number;
  material: string;
  description: string;
  city: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
}

export async function createItem(input: NewItemInput, files: File[], previews: string[]): Promise<Item> {
  const sb = getSupabase();
  if (!sb) {
    await sleep(900);
    const { contactName, contactPhone, contactEmail, ...rest } = input;
    const contact = { name: contactName.trim(), phone: contactPhone.trim() || undefined, email: contactEmail.trim() || undefined };
    setState(() => ({ profile: { ...contact, city: input.city } }));
    const item: Item = {
      ...rest,
      contact,
      id: `m-${uid()}`,
      images: previews.length ? previews : ["/items/i05-1.svg"],
      sellerId: "me",
      seller: demoMe(),
      status: "available",
      createdAt: new Date().toISOString(),
      likes: 0,
      aspect: 0.8,
    };
    const reward = RECOIN_RULES[input.mode];
    setState((s) => ({
      myItems: [item, ...s.myItems],
      recoins: [{ id: uid(), amount: reward, reason: `Listed “${input.title}” to ${input.mode}`, createdAt: item.createdAt }, ...s.recoins],
    }));
    return item;
  }
  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) throw new Error("Please sign in first");
  const urls: string[] = [];
  for (const file of files) {
    const path = `${auth.user.id}/${Date.now()}-${uid()}.${file.name.split(".").pop()}`;
    const { error } = await sb.storage.from("item-images").upload(path, file, { cacheControl: "3600" });
    if (error) throw error;
    urls.push(sb.storage.from("item-images").getPublicUrl(path).data.publicUrl);
  }
  const { data, error } = await sb
    .from("items")
    .insert({
      owner_id: auth.user.id,
      title: input.title,
      brand: input.brand,
      category: input.category,
      gender: input.gender,
      size: input.size,
      condition: input.condition,
      mode: input.mode,
      price: input.mode === "resell" ? input.price : input.mode === "donate" ? 0 : null,
      original_price: input.originalPrice,
      times_worn: input.timesWorn,
      material: input.material,
      description: input.description,
      city: input.city,
      images: urls,
      contact_name: input.contactName.trim(),
      contact_phone: input.contactPhone.trim() || null,
      contact_email: input.contactEmail.trim() || null,
    })
    .select("*, owner:profiles(*)")
    .single();
  if (error) throw error;
  return toItem(data);
}

/* ------------------------------ wishlist ------------------------------- */
export async function toggleWishlist(itemId: string, on: boolean) {
  const sb = getSupabase();
  if (!sb) {
    setState((s) => ({ wishlist: on ? [...new Set([...s.wishlist, itemId])] : s.wishlist.filter((x) => x !== itemId) }));
    return;
  }
  const { data } = await sb.auth.getUser();
  if (!data.user) throw new Error("Sign in to save items");
  if (on) await sb.from("wishlist").upsert({ user_id: data.user.id, item_id: itemId });
  else await sb.from("wishlist").delete().match({ user_id: data.user.id, item_id: itemId });
}

/* ------------------------------ swap zone ------------------------------ */
/** Records a right-swipe. Returns a Match if the other person already liked one of your items. */
export async function likeSwap(item: Item, offeredItemId?: string): Promise<Match | null> {
  const sb = getSupabase();
  if (!sb) {
    const s = getState();
    setState((st) => ({ swapLiked: [...st.swapLiked, item.id], swapSeen: [...st.swapSeen, item.id] }));
    // Demo: deterministic "mutual like" for some items so the match moment can be seen
    const mutual = ["i05", "i12", "i21", "i19"].includes(item.id) || s.swapLiked.length % 3 === 2;
    if (!mutual) return null;
    const myItem = s.myItems.find((i) => i.mode === "swap") ?? s.myItems[0];
    const other = item.seller ?? userById(item.sellerId)!;
    const match: Match = { id: uid(), myItem, theirItem: item, other, createdAt: new Date().toISOString() };
    const convId = `c-${uid()}`;
    setState((st) => ({
      matches: [match, ...st.matches],
      conversations: [{ id: convId, other, item, lastMessage: "You matched! Say hi 👋", updatedAt: match.createdAt, unread: 1 }, ...st.conversations],
      recoins: [{ id: uid(), amount: RECOIN_RULES.swap, reason: `Swap match with ${other.name.split(" ")[0]}`, createdAt: match.createdAt }, ...st.recoins],
    }));
    return match;
  }
  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) throw new Error("Sign in to swap");
  const { error } = await sb.from("swap_likes").insert({ liker_id: auth.user.id, item_id: item.id, offered_item_id: offeredItemId ?? null });
  if (error && error.code !== "23505") throw error;
  // DB trigger creates the match; check whether one exists now
  const { data: m } = await sb
    .from("matches")
    .select("*")
    .or(`and(item_a.eq.${item.id},user_b.eq.${auth.user.id}),and(item_b.eq.${item.id},user_a.eq.${auth.user.id})`)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!m) return null;
  const other = item.seller ?? (await sb.from("profiles").select("*").eq("id", item.sellerId).single()).data;
  const myItemId = m.item_a === item.id ? m.item_b : m.item_a;
  const myItem = await getItem(myItemId);
  return { id: m.id, myItem: myItem!, theirItem: item, other: "tone" in (other as object) ? (other as Profile) : toProfile(other), createdAt: m.created_at };
}

export function skipSwap(itemId: string) {
  if (!getSupabase()) setState((s) => ({ swapSeen: [...s.swapSeen, itemId] }));
}

/* ------------------------------ donations ------------------------------ */
export async function claimDonation(itemId: string, payload: { type: "self" | "ngo_pickup"; ngo?: string; address?: string; date?: string }) {
  const sb = getSupabase();
  if (!sb) {
    await sleep(700);
    setState((s) => ({
      claimed: [...s.claimed, itemId],
      recoins: [{ id: uid(), amount: RECOIN_RULES.claim, reason: payload.type === "ngo_pickup" ? `NGO pickup booked (${payload.ngo})` : "Claimed a donated item", createdAt: new Date().toISOString() }, ...s.recoins],
    }));
    return;
  }
  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) throw new Error("Sign in to claim");
  const { error } = await sb.from("donations_claims").insert({
    item_id: itemId,
    claimer_id: auth.user.id,
    claim_type: payload.type,
    ngo_name: payload.ngo ?? null,
    pickup_address: payload.address ?? null,
    pickup_date: payload.date ?? null,
  });
  if (error) throw error;
}

/* -------------------------------- chat --------------------------------- */
export async function sendMessage(conversationId: string, body: string): Promise<Message> {
  const sb = getSupabase();
  const msg: Message = { id: uid(), conversationId, senderId: "me", body, createdAt: new Date().toISOString() };
  if (!sb) {
    setState((s) => ({
      messages: [...s.messages, msg],
      conversations: s.conversations.map((c) => (c.id === conversationId ? { ...c, lastMessage: body, updatedAt: msg.createdAt } : c)),
    }));
    // Simulated reply so realtime feels alive in demo mode
    setTimeout(() => {
      const replies = ["Sounds good! 🙌", "Sure, let me check and get back.", "Perfect, see you then!", "Haha yes, it’s in great condition.", "Can you share one more photo?"];
      const reply: Message = { id: uid(), conversationId, senderId: "other", body: replies[Math.floor(Math.random() * replies.length)], createdAt: new Date().toISOString() };
      setState((s) => ({
        messages: [...s.messages, reply],
        conversations: s.conversations.map((c) => (c.id === conversationId ? { ...c, lastMessage: reply.body, updatedAt: reply.createdAt } : c)),
      }));
    }, 1600);
    return msg;
  }
  const { data: auth } = await sb.auth.getUser();
  const { data, error } = await sb.from("messages").insert({ conversation_id: conversationId, sender_id: auth.user!.id, body }).select().single();
  if (error) throw error;
  return { id: data.id, conversationId, senderId: data.sender_id, body: data.body, createdAt: data.created_at };
}

/** Realtime subscription to new messages in one conversation (LIVE mode only). */
export function subscribeToMessages(conversationId: string, onMessage: (m: Message) => void) {
  const sb = getSupabase();
  if (!sb) return () => {};
  const channel = sb
    .channel(`messages:${conversationId}`)
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: `conversation_id=eq.${conversationId}` }, (payload) => {
      const r = payload.new as any;
      onMessage({ id: r.id, conversationId, senderId: r.sender_id, body: r.body, createdAt: r.created_at });
    })
    .subscribe();
  return () => {
    sb.removeChannel(channel);
  };
}

/* ------------------------- live-mode list queries ---------------------- */
export async function listConversations() {
  const sb = getSupabase();
  if (!sb) return null; // demo store is used instead
  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) return [];
  const me = auth.user.id;
  const { data } = await sb
    .from("conversations")
    .select("*, item:items(*), a:profiles!conversations_user_a_fkey(*), b:profiles!conversations_user_b_fkey(*)")
    .or(`user_a.eq.${me},user_b.eq.${me}`)
    .order("updated_at", { ascending: false });
  return (data ?? []).map((c: any) => ({
    id: c.id,
    other: toProfile(c.user_a === me ? c.b : c.a),
    item: toItem(c.item),
    lastMessage: c.last_message ?? "Say hi 👋",
    updatedAt: c.updated_at,
    unread: 0,
  }));
}

export async function listMessages(conversationId: string): Promise<Message[] | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data: auth } = await sb.auth.getUser();
  const { data } = await sb.from("messages").select("*").eq("conversation_id", conversationId).order("created_at");
  return (data ?? []).map((r: any) => ({ id: r.id, conversationId, senderId: r.sender_id === auth.user?.id ? "me" : r.sender_id, body: r.body, createdAt: r.created_at }));
}

export async function getMyDashboard() {
  const sb = getSupabase();
  if (!sb) return null;
  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) return null;
  const me = auth.user.id;
  const [items, txns, matches] = await Promise.all([
    sb.from("items").select("*").eq("owner_id", me).order("created_at", { ascending: false }),
    sb.from("recoins_transactions").select("*").eq("user_id", me).order("created_at", { ascending: false }),
    sb.from("matches").select("*, ia:items!matches_item_a_fkey(*), ib:items!matches_item_b_fkey(*), pa:profiles!matches_user_a_fkey(*), pb:profiles!matches_user_b_fkey(*)").or(`user_a.eq.${me},user_b.eq.${me}`),
  ]);
  return {
    myItems: (items.data ?? []).map(toItem),
    recoins: (txns.data ?? []).map((t: any) => ({ id: t.id, amount: t.amount, reason: t.reason, createdAt: t.created_at })),
    matches: (matches.data ?? []).map((m: any) => {
      const iAmA = m.user_a === me;
      return { id: m.id, myItem: toItem(iAmA ? m.ia : m.ib), theirItem: toItem(iAmA ? m.ib : m.ia), other: toProfile(iAmA ? m.pb : m.pa), createdAt: m.created_at } as Match;
    }),
  };
}

/** Donor asks a partner NGO to collect a bag of clothes from their doorstep. */
export async function requestNgoPickup(p: { ngo: string; address: string; city: string; date: string; bags: number; phone: string }) {
  const sb = getSupabase();
  if (!sb) {
    await sleep(900);
    setState((s) => ({
      recoins: [{ id: uid(), amount: RECOIN_RULES.donate, reason: `NGO pickup booked with ${p.ngo}`, createdAt: new Date().toISOString() }, ...s.recoins],
    }));
    return;
  }
  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) throw new Error("Sign in to book a pickup");
  const { error } = await sb.from("donations_claims").insert({
    item_id: null,
    claimer_id: auth.user.id,
    claim_type: "ngo_pickup",
    ngo_name: p.ngo,
    pickup_address: `${p.address}, ${p.city}`,
    pickup_date: p.date,
    bags: p.bags,
    contact_phone: p.phone,
  });
  if (error) throw error;
}

/** Buy a resell item. */
export async function placeOrder(item: Item) {
  const sb = getSupabase();
  if (!sb) {
    await sleep(700);
    return;
  }
  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) throw new Error("Sign in to buy");
  const { error } = await sb.from("orders").insert({ item_id: item.id, buyer_id: auth.user.id, seller_id: item.sellerId, amount: item.price });
  if (error) throw error;
}

/** Find or create the chat thread between me and an item's owner. Returns conversation id. */
export async function startConversation(item: Item): Promise<string> {
  const sb = getSupabase();
  if (!sb) {
    if (item.sellerId === "me") throw new Error("This is your own listing");
    const existing = getState().conversations.find((c) => c.item.id === item.id);
    if (existing) return existing.id;
    const id = `c-${uid()}`;
    const other = item.seller ?? userById(item.sellerId) ?? DEMO_ME;
    setState((s) => ({ conversations: [{ id, other, item, lastMessage: "Start the conversation 👋", updatedAt: new Date().toISOString(), unread: 0 }, ...s.conversations] }));
    return id;
  }
  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) throw new Error("Sign in to chat");
  const me = auth.user.id;
  if (me === item.sellerId) throw new Error("This is your own listing");
  const { data: found } = await sb
    .from("conversations")
    .select("id")
    .eq("item_id", item.id)
    .or(`and(user_a.eq.${me},user_b.eq.${item.sellerId}),and(user_a.eq.${item.sellerId},user_b.eq.${me})`)
    .limit(1)
    .maybeSingle();
  if (found) return found.id;
  const { data, error } = await sb.from("conversations").insert({ item_id: item.id, user_a: me, user_b: item.sellerId }).select("id").single();
  if (error) throw error;
  return data.id;
}

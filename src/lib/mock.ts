import seed from "./seed.json";
import { photoUrls } from "./photos";
import type { Conversation, Item, Match, Message, Profile, RecoinTxn } from "./types";

const ago = (days: number, hours = 0) => new Date(Date.now() - days * 864e5 - hours * 36e5).toISOString();

export const DEMO_ME: Profile = {
  id: "me",
  name: "Ananya Rao",
  city: "Ahmedabad",
  rating: 4.9,
  rehomed: 14,
  joined: "2025-09",
  tone: "#1F3D2B",
  bio: "Slow fashion, fast replies.",
};

export const USERS: Profile[] = [DEMO_ME, ...(seed.users as Profile[])];
export const userById = (id: string) => USERS.find((u) => u.id === id);

type SeedItem = (typeof seed.items)[number];

const toItem = (s: SeedItem, overrides: Partial<Item> = {}): Item => ({
  id: s.id,
  title: s.title,
  brand: s.brand,
  category: s.kind as Item["category"],
  gender: s.gender as Item["gender"],
  size: s.size,
  condition: s.condition as Item["condition"],
  mode: s.mode as Item["mode"],
  price: s.price,
  originalPrice: s.originalPrice,
  city: s.city,
  timesWorn: s.timesWorn,
  images: photoUrls(s.id, 600 / s.h),
  material: s.material,
  description: s.description,
  sellerId: s.seller,
  seller: userById(s.seller),
  status: "available",
  createdAt: ago(s.days, (s.likes % 9) + 1),
  likes: s.likes,
  aspect: 600 / s.h,
  ...overrides,
});

export const ITEMS: Item[] = seed.items.map((s) => toItem(s));
export const itemById = (id: string) => ITEMS.find((i) => i.id === id) ?? MY_ITEMS.find((i) => i.id === id);

const pick = (id: string) => seed.items.find((s) => s.id === id)!;

/** The demo user's own wardrobe (re-uses seed artwork). */
export const MY_ITEMS: Item[] = [
  toItem(pick("i15"), { id: "m1", title: "Rust Check Overshirt", sellerId: "me", seller: DEMO_ME, mode: "swap", price: null, city: "Ahmedabad", likes: 12 }),
  toItem(pick("i16"), { id: "m2", title: "Chikankari Kurti, Mint", sellerId: "me", seller: DEMO_ME, mode: "resell", price: 950, city: "Ahmedabad", likes: 31 }),
  toItem(pick("i07"), { id: "m3", title: "Festive Kids Kurta", sellerId: "me", seller: DEMO_ME, mode: "donate", price: 0, status: "claimed", city: "Ahmedabad", likes: 6 }),
  toItem(pick("i20"), { id: "m4", title: "Sage Rib Hoodie", sellerId: "me", seller: DEMO_ME, mode: "resell", price: 650, status: "sold", city: "Ahmedabad", likes: 19 }),
];

export const TRENDING = [...ITEMS].sort((a, b) => b.likes - a.likes).slice(0, 10);

export const MATCHES: Match[] = [
  { id: "mt1", myItem: MY_ITEMS[0], theirItem: itemById("i08")!, other: userById("u6")!, createdAt: ago(0, 3) },
  { id: "mt2", myItem: MY_ITEMS[0], theirItem: itemById("i03")!, other: userById("u2")!, createdAt: ago(2) },
];

export const CONVERSATIONS: Conversation[] = [
  { id: "c1", other: userById("u6")!, item: itemById("i08")!, lastMessage: "Can we meet at Phoenix Palladium on Saturday?", updatedAt: ago(0, 1), unread: 2 },
  { id: "c2", other: userById("u1")!, item: itemById("i01")!, lastMessage: "Yes, it’s still available 😊", updatedAt: ago(0, 5), unread: 0 },
  { id: "c3", other: userById("u2")!, item: itemById("i03")!, lastMessage: "Deal! 32 waist fits you?", updatedAt: ago(2), unread: 0 },
];

export const MESSAGES: Message[] = [
  { id: "x1", conversationId: "c1", senderId: "u6", body: "Hey! We matched 🎉 I love your rust overshirt.", createdAt: ago(0, 3) },
  { id: "x2", conversationId: "c1", senderId: "me", body: "Same! Your cord jacket is exactly what I was hunting for.", createdAt: ago(0, 2.8) },
  { id: "x3", conversationId: "c1", senderId: "u6", body: "Swap in person? I’m in Bandra but come to Ahmedabad every month.", createdAt: ago(0, 2) },
  { id: "x4", conversationId: "c1", senderId: "u6", body: "Can we meet at Phoenix Palladium on Saturday?", createdAt: ago(0, 1) },
  { id: "x5", conversationId: "c2", senderId: "me", body: "Hi Aarohi, is the indigo anarkali still available?", createdAt: ago(0, 6) },
  { id: "x6", conversationId: "c2", senderId: "u1", body: "Yes, it’s still available 😊", createdAt: ago(0, 5) },
  { id: "x7", conversationId: "c3", senderId: "u2", body: "Deal! 32 waist fits you?", createdAt: ago(2) },
];

export const RECOINS: RecoinTxn[] = [
  { id: "r1", amount: 50, reason: "Donated “Festive Kids Kurta”", createdAt: ago(1) },
  { id: "r2", amount: 30, reason: "Swap match with Zoya", createdAt: ago(0, 3) },
  { id: "r3", amount: 10, reason: "Listed “Chikankari Kurti, Mint”", createdAt: ago(4) },
  { id: "r4", amount: -100, reason: "Redeemed: free doorstep pickup", createdAt: ago(6) },
  { id: "r5", amount: 200, reason: "Welcome bonus", createdAt: ago(20) },
];

export const ORDERS = [
  { id: "o1", item: itemById("i09")!, status: "Out for delivery", amount: 1450, date: ago(1) },
  { id: "o2", item: itemById("i16")!, status: "Delivered", amount: 1250, date: ago(9) },
];

export const TESTIMONIALS = [
  { name: "Priya S.", city: "Ahmedabad", quote: "Swapped my sister’s wedding lehenga for two everyday kurta sets. Felt like magic, and no money changed hands.", mode: "swap" as const },
  { name: "Rahul V.", city: "Mumbai", quote: "Sold four pairs of jeans I never wore in a weekend. The AI price was spot on.", mode: "resell" as const },
  { name: "Asha Foundation", city: "Delhi", quote: "ReWear pickups brought 600+ winter sweaters to our shelter children last December.", mode: "donate" as const },
  { name: "Neha K.", city: "Pune", quote: "The swipe Swap Zone is dangerously fun. My wardrobe is finally all things I love.", mode: "swap" as const },
  { name: "Imran A.", city: "Bengaluru", quote: "I donate everything my kids outgrow. The ReCoins paid for my last delivery!", mode: "donate" as const },
];

export const NGOS = [
  { id: "n1", name: "Goonj", city: "Delhi · Pan-India", focus: "Clothing for rural families", pickup: true },
  { id: "n2", name: "Smile Foundation", city: "Mumbai", focus: "Children’s education & welfare", pickup: true },
  { id: "n3", name: "Manav Sadhna", city: "Ahmedabad", focus: "Community support, Gandhi Ashram", pickup: true },
  { id: "n4", name: "Robin Hood Army", city: "Bengaluru · Pune", focus: "Winter clothing drives", pickup: false },
];

export const PLATFORM_IMPACT = { water: 48_200_000, co2: 212_000, items: 86_450, members: 32_000 };

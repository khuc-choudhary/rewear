"use client";
/**
 * Tiny local store for DEMO MODE (no Supabase). Persists to localStorage so the
 * demo feels real across refreshes: wishlist, your listings, swaps, chats, ReCoins.
 */
import { useSyncExternalStore } from "react";
import { CONVERSATIONS, MATCHES, MESSAGES, MY_ITEMS, RECOINS } from "./mock";
import type { Contact, Conversation, Item, Match, Message, RecoinTxn } from "./types";

export interface DemoState {
  wishlist: string[];
  myItems: Item[];
  swapSeen: string[];
  swapLiked: string[];
  matches: Match[];
  conversations: Conversation[];
  messages: Message[];
  recoins: RecoinTxn[];
  claimed: string[];
  /** the demo user's own name / phone / email, saved from the listing form */
  profile: (Contact & { city?: string }) | null;
}

const KEY = "rewear-demo-v1";
const initial: DemoState = {
  wishlist: ["i02", "i06"],
  myItems: MY_ITEMS,
  swapSeen: [],
  swapLiked: [],
  matches: MATCHES,
  conversations: CONVERSATIONS,
  messages: MESSAGES,
  recoins: RECOINS,
  claimed: [],
  profile: null,
};

let state: DemoState = initial;
let hydrated = false;
const listeners = new Set<() => void>();

function hydrate() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = { ...initial, ...JSON.parse(raw) };
  } catch {
    /* ignore corrupt storage */
  }
}

export function getState() {
  hydrate();
  return state;
}

export function setState(fn: (s: DemoState) => Partial<DemoState>) {
  hydrate();
  state = { ...state, ...fn(state) };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage may be unavailable */
  }
  listeners.forEach((l) => l());
}

export function resetDemo() {
  state = initial;
  try {
    localStorage.removeItem(KEY);
  } catch {}
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useDemo<T>(selector: (s: DemoState) => T): T {
  return useSyncExternalStore(subscribe, () => selector(getState()), () => selector(initial));
}

export const balance = (txns: RecoinTxn[]) => txns.reduce((a, t) => a + t.amount, 0);

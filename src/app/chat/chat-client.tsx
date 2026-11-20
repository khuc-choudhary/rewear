"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Search, Send, Smile } from "lucide-react";
import { ModeChip } from "@/components/items/badges";
import { PriceTag } from "@/components/items/item-card";
import { EmptyState } from "@/components/layout/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { listConversations, listMessages, sendMessage, subscribeToMessages } from "@/lib/api";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { setState, useDemo } from "@/lib/store";
import type { Conversation, Message } from "@/lib/types";
import { cn, initials, timeAgo } from "@/lib/utils";

const QUICK = ["Is this still available?", "Can we meet this weekend?", "Would you do ₹100 less?", "Sending a swap offer 🙌"];

export function ChatClient() {
  const params = useSearchParams();
  const router = useRouter();
  const demoConvs = useDemo((s) => s.conversations);
  const demoMsgs = useDemo((s) => s.messages);
  const [liveConvs, setLiveConvs] = useState<Conversation[] | null>(null);
  const [liveMsgs, setLiveMsgs] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const [q, setQ] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  const convs = liveConvs ?? demoConvs;
  const activeId = params.get("c") ?? null;
  const active = convs.find((c) => c.id === activeId) ?? null;

  useEffect(() => {
    if (isSupabaseConfigured) listConversations().then((c) => c && setLiveConvs(c));
  }, []);

  // live: load + subscribe
  useEffect(() => {
    if (!isSupabaseConfigured || !activeId) return;
    listMessages(activeId).then((m) => m && setLiveMsgs(m));
    return subscribeToMessages(activeId, (m) => setLiveMsgs((prev) => (prev.some((p) => p.id === m.id) ? prev : [...prev, { ...m, senderId: m.senderId }])));
  }, [activeId]);

  // demo: mark read
  useEffect(() => {
    if (!isSupabaseConfigured && activeId) setState((s) => ({ conversations: s.conversations.map((c) => (c.id === activeId ? { ...c, unread: 0 } : c)) }));
  }, [activeId]);

  const messages = useMemo(() => (isSupabaseConfigured ? liveMsgs : demoMsgs.filter((m) => m.conversationId === activeId)), [liveMsgs, demoMsgs, activeId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    if (messages.at(-1)?.senderId !== "me") setTyping(false);
  }, [messages]);

  const send = async (body: string) => {
    if (!body.trim() || !activeId) return;
    setText("");
    const m = await sendMessage(activeId, body.trim());
    if (isSupabaseConfigured) setLiveMsgs((prev) => (prev.some((p) => p.id === m.id) ? prev : [...prev, { ...m, senderId: "me" }]));
    else setTimeout(() => setTyping(true), 400);
  };

  const open = (id: string | null) => router.replace(id ? `/chat?c=${id}` : "/chat", { scroll: false });
  const filtered = convs.filter((c) => c.other.name.toLowerCase().includes(q.toLowerCase()) || c.item.title.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="container pb-6 pt-28 md:pt-32">
      <div className="grid h-[calc(100dvh-9rem)] min-h-[560px] overflow-hidden rounded-[2.25rem] border border-border bg-card md:grid-cols-[340px_1fr]">
        {/* Conversation list */}
        <aside className={cn("flex flex-col border-r border-border", active && "hidden md:flex")} aria-label="Conversations">
          <div className="border-b border-border p-5">
            <h1 className="font-display text-4xl">Messages</h1>
            <div className="relative mt-4">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search chats" className="h-11 rounded-full pl-10" aria-label="Search chats" />
            </div>
          </div>
          <ul className="flex-1 overflow-y-auto p-2" data-lenis-prevent>
            {filtered.map((c) => (
              <li key={c.id}>
                <button onClick={() => open(c.id)} aria-current={c.id === activeId} className={cn("flex w-full items-center gap-3 rounded-3xl p-3 text-left transition", c.id === activeId ? "bg-butter-100 dark:bg-forest-900" : "hover:bg-muted")}>
                  <span className="relative">
                    <span className="grid h-12 w-12 place-items-center rounded-full text-sm font-semibold text-cream" style={{ background: c.other.tone }}>
                      {initials(c.other.name)}
                    </span>
                    <img src={c.item.images[0]} alt="" className="absolute -bottom-1 -right-1 h-6 w-6 rounded-lg object-cover ring-2 ring-card" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate font-medium">{c.other.name}</span>
                      <span className="shrink-0 text-[11px] text-muted-foreground">{timeAgo(c.updatedAt)}</span>
                    </span>
                    <span className="flex items-center justify-between gap-2">
                      <span className={cn("truncate text-sm", c.unread ? "font-semibold text-foreground" : "text-muted-foreground")}>{c.lastMessage}</span>
                      {c.unread > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-terracotta px-1.5 text-[11px] font-bold text-forest-950">{c.unread}</span>}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </aside>

        {/* Thread */}
        <section className={cn("flex min-h-0 flex-col", !active && "hidden md:flex")} aria-label="Conversation">
          {!active ? (
            <div className="grid flex-1 place-items-center p-8">
              <EmptyState title="Pick a conversation" body="Chats with buyers, sellers and swap matches show up here in real time." action={<Button asChild variant="butter"><Link href="/swap">Find a swap match</Link></Button>} />
            </div>
          ) : (
            <>
              <header className="flex items-center gap-3 border-b border-border p-4">
                <button className="grid h-10 w-10 place-items-center rounded-full hover:bg-muted md:hidden" onClick={() => open(null)} aria-label="Back to conversations">
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <span className="grid h-11 w-11 place-items-center rounded-full text-sm font-semibold text-cream" style={{ background: active.other.tone }}>
                  {initials(active.other.name)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{active.other.name}</p>
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <span className="h-2 w-2 rounded-full bg-sage-700" /> Active now · {active.other.city}
                  </p>
                </div>
                <Link href={`/item/${active.item.id}`} className="hidden items-center gap-3 rounded-2xl border border-border p-1.5 pr-4 transition hover:bg-muted sm:flex">
                  <img src={active.item.images[0]} alt="" className="h-11 w-9 rounded-xl object-cover" />
                  <span className="text-sm">
                    <span className="block max-w-[180px] truncate font-medium">{active.item.title}</span>
                    <span className="flex items-center gap-2 text-xs">
                      <ModeChip mode={active.item.mode} className="!px-1.5 !py-0.5 text-[10px]" /> <PriceTag item={active.item} className="text-xs" />
                    </span>
                  </span>
                </Link>
              </header>

              <div className="flex-1 space-y-2 overflow-y-auto bg-[radial-gradient(circle_at_1px_1px,hsl(var(--border))_1px,transparent_0)] bg-[length:22px_22px] p-5" data-lenis-prevent aria-live="polite">
                <p className="mx-auto mb-4 w-fit rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">Chat about “{active.item.title}”. Meet in public places for exchanges 💚</p>
                <AnimatePresence initial={false}>
                  {messages.map((m) => {
                    const mine = m.senderId === "me";
                    return (
                      <motion.div key={m.id} layout initial={{ opacity: 0, y: 16, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", stiffness: 380, damping: 30 }} className={cn("flex", mine ? "justify-end" : "justify-start")}>
                        <div className={cn("max-w-[78%] rounded-3xl px-4 py-2.5 text-[15px] shadow-sm", mine ? "rounded-br-lg bg-forest text-cream dark:bg-cream dark:text-forest" : "rounded-bl-lg bg-cream-200 text-forest-900 dark:bg-forest-800 dark:text-cream")}>
                          <p>{m.body}</p>
                          <p className={cn("mt-1 text-right text-[10px]", mine ? "opacity-60" : "opacity-50")}>{new Date(m.createdAt).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}</p>
                        </div>
                      </motion.div>
                    );
                  })}
                  {typing && (
                    <motion.div key="typing" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex">
                      <div className="flex gap-1 rounded-3xl rounded-bl-lg bg-cream-200 px-4 py-3.5 dark:bg-forest-800" aria-label={`${active.other.name} is typing`}>
                        {[0, 1, 2].map((i) => (
                          <motion.span key={i} className="h-2 w-2 rounded-full bg-forest/50 dark:bg-cream/50" animate={{ y: [0, -5, 0] }} transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }} />
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
                <div ref={endRef} />
              </div>

              <div className="border-t border-border p-3">
                <div className="mb-2 flex gap-2 overflow-x-auto no-scrollbar">
                  {QUICK.map((qr) => (
                    <button key={qr} onClick={() => send(qr)} className="shrink-0 rounded-full border border-border px-3 py-1.5 text-xs hover:bg-muted">
                      {qr}
                    </button>
                  ))}
                </div>
                <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="flex items-center gap-2">
                  <button type="button" className="grid h-11 w-11 place-items-center rounded-full hover:bg-muted" aria-label="Add emoji" onClick={() => setText((t) => t + "😊")}>
                    <Smile className="h-5 w-5" />
                  </button>
                  <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a message…" className="h-12 flex-1 rounded-full" aria-label="Message" />
                  <Button type="submit" size="icon" variant="accent" className="h-12 w-12" disabled={!text.trim()} aria-label="Send">
                    <Send />
                  </Button>
                </form>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

"use client";
import { photoOf } from "@/lib/photos";
import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Logo, Squiggle, Star } from "@/components/layout/doodles";
import { signInWithGoogle } from "@/lib/api";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { cn } from "@/lib/utils";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}

const COLLAGE = [photoOf("i06"), photoOf("i01"), photoOf("i08"), photoOf("i21"), photoOf("i12"), photoOf("i03")];

export function LoginClient() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [busy, setBusy] = useState(false);
  const params = useSearchParams();
  const router = useRouter();
  const next = params.get("next") ?? "/dashboard";

  const google = async () => {
    setBusy(true);
    try {
      const r = await signInWithGoogle(next);
      if (r.demo) {
        toast.success("Signed in to the demo", { description: "Add Supabase keys to enable real Google sign-in." });
        router.push(next);
      }
    } catch (e) {
      toast.error((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <div className="container grid min-h-dvh items-center gap-10 pb-10 pt-28 lg:grid-cols-2">
      <div className="relative hidden h-[640px] overflow-hidden rounded-[2.5rem] bg-forest p-10 text-cream lg:block">
        <div className="absolute -right-10 top-0 grid w-[70%] rotate-6 grid-cols-2 gap-4">
          {COLLAGE.map((src, i) => (
            <motion.img key={src} src={src} alt="" aria-hidden initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 * i, duration: 0.8, ease: [0.22, 1, 0.36, 1] }} className={cn("rounded-3xl", i % 2 && "translate-y-16")} />
          ))}
        </div>
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-forest via-forest/95 to-transparent" />
        <div className="absolute bottom-10 left-10 right-10">
          <Star className="mb-6 h-8 w-8 animate-spin-slow text-butter" />
          <p className="font-display text-5xl leading-[1.05]">
            “My wardrobe is finally <span className="italic text-butter">all things I love.</span>”
          </p>
          <p className="mt-4 text-sm text-cream/70">Neha K., Pune · 23 swaps</p>
        </div>
      </div>

      <div className="mx-auto w-full max-w-md">
        <Link href="/" className="mb-10 block w-fit">
          <Logo className="text-4xl" />
        </Link>
        <div className="isolate mb-8 inline-flex rounded-full border border-border bg-card p-1" role="tablist">
          {(["login", "signup"] as const).map((m) => (
            <button key={m} role="tab" aria-selected={mode === m} onClick={() => setMode(m)} className={cn("relative rounded-full px-5 py-2 text-sm font-medium", mode === m ? "text-cream dark:text-forest" : "text-muted-foreground")}>
              {mode === m && <motion.span layoutId="auth-tab" className="absolute inset-0 -z-10 rounded-full bg-forest dark:bg-cream" />}
              {m === "login" ? "Log in" : "Sign up"}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={mode} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.3 }}>
            <h1 className="font-display text-6xl leading-none">{mode === "login" ? <>Welcome <span className="italic">back</span></> : <>Join the <span className="italic">closet</span></>}</h1>
            <p className="mt-4 text-muted-foreground">{mode === "login" ? "Pick up where you left off: your matches, chats and ReCoins are waiting." : "Create your free account and get 200 ReCoins to start swapping."}</p>
          </motion.div>
        </AnimatePresence>
        <Button onClick={google} disabled={busy} size="lg" variant="outline" className="mt-10 h-14 w-full border-forest/25 bg-card text-base">
          {busy ? <Loader2 className="animate-spin" /> : <GoogleIcon />} Continue with Google
        </Button>
        {!isSupabaseConfigured && (
          <p className="mt-4 flex items-start gap-2 rounded-2xl bg-butter-100 p-3 text-xs text-forest-900">
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Demo mode: Supabase keys aren’t set, so this signs you into a sample account. See README to enable real Google login.
          </p>
        )}
        <Squiggle className="my-10 w-24 text-terracotta" />
        <p className="text-xs text-muted-foreground">
          By continuing you agree to ReWear’s community guidelines. We never post on your behalf.
        </p>
      </div>
    </div>
  );
}

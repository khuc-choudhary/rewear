"use client";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { PhotoFallback } from "./photo-fallback";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
      <SmoothScroll />
      <PhotoFallback />
      {children}
      <Toaster
        position="bottom-center"
        toastOptions={{
          classNames: {
            toast: "!rounded-3xl !border-forest/10 !bg-forest !text-cream !shadow-2xl !font-sans",
            description: "!text-cream/75",
            actionButton: "!bg-butter !text-forest-900 !rounded-full",
          },
        }}
      />
    </ThemeProvider>
  );
}

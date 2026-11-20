import Link from "next/link";
import { Instagram, Linkedin, Twitter } from "lucide-react";
import { Logo, Squiggle, Star } from "./doodles";

export function Footer() {
  return (
    <footer className="relative mt-24 overflow-hidden rounded-t-[3rem] bg-forest text-cream">
      <div className="container py-16 md:py-24">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo className="text-4xl" />
            <p className="mt-5 max-w-sm text-cream/75">India’s friendliest closet-sharing community. Resell, swap or donate pre-loved clothes, and keep fashion out of landfills.</p>
            <Squiggle className="mt-8 w-40 text-butter" />
          </div>
          {[
            { h: "Platform", l: [["Explore", "/explore"], ["Swap Zone", "/swap"], ["Donate Corner", "/donate"], ["List an item", "/list"]] },
            { h: "Account", l: [["Dashboard", "/dashboard"], ["Messages", "/chat"], ["ReCoins", "/dashboard#wallet"], ["Log in", "/login"]] },
            { h: "Cities", l: [["Ahmedabad", "/explore?city=Ahmedabad"], ["Mumbai", "/explore?city=Mumbai"], ["Delhi", "/explore?city=Delhi"], ["Bengaluru", "/explore?city=Bengaluru"]] },
          ].map((col) => (
            <div key={col.h}>
              <h3 className="mb-4 text-xs font-semibold uppercase tracking-[.2em] text-butter">{col.h}</h3>
              <ul className="space-y-2.5">
                {col.l.map(([label, href]) => (
                  <li key={label}>
                    <Link href={href} className="text-cream/80 transition hover:text-cream">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-20 flex items-end justify-between gap-6 border-t border-cream/15 pt-8">
          <p className="text-sm text-cream/60">© {new Date().getFullYear()} ReWear. Made with care in Ahmedabad.</p>
          <div className="flex gap-2">
            {[Instagram, Twitter, Linkedin].map((Icon, i) => (
              <a key={i} href="#" aria-label={["Instagram", "Twitter", "LinkedIn"][i]} className="grid h-10 w-10 place-items-center rounded-full border border-cream/20 transition hover:bg-cream hover:text-forest">
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
      <div aria-hidden className="pointer-events-none select-none whitespace-nowrap text-center font-display text-[22vw] leading-[.75] text-cream/[.06]">
        Re<span className="italic">Wear</span>
      </div>
      <Star className="absolute right-[8%] top-16 h-10 w-10 animate-spin-slow text-terracotta" />
    </footer>
  );
}

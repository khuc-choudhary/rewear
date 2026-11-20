import type { Category, Item } from "./types";

/**
 * Rough lifecycle footprint of producing a NEW garment of each category.
 * Re-wearing an item instead of buying new is credited with ~80% of that footprint.
 * Sources (order-of-magnitude): WRAP, Ellen MacArthur Foundation, UNEP fashion reports.
 */
const FOOTPRINT: Record<Category, { water: number; co2: number; kg: number }> = {
  tshirt: { water: 2700, co2: 7, kg: 0.2 },
  shirt: { water: 2700, co2: 8, kg: 0.25 },
  jeans: { water: 7500, co2: 33, kg: 0.7 },
  kurti: { water: 3000, co2: 9, kg: 0.3 },
  kurta: { water: 3000, co2: 9, kg: 0.35 },
  saree: { water: 6000, co2: 15, kg: 0.6 },
  lehenga: { water: 8000, co2: 25, kg: 1.8 },
  dress: { water: 3500, co2: 12, kg: 0.4 },
  jacket: { water: 4000, co2: 20, kg: 0.9 },
  hoodie: { water: 3500, co2: 14, kg: 0.6 },
};
const DISPLACEMENT = 0.8;

export function ecoImpact(item: Pick<Item, "category">) {
  const f = FOOTPRINT[item.category] ?? FOOTPRINT.tshirt;
  return {
    water: Math.round(f.water * DISPLACEMENT),
    co2: +(f.co2 * DISPLACEMENT).toFixed(1),
    waste: +(f.kg).toFixed(2),
  };
}

export function totalImpact(items: Pick<Item, "category">[]) {
  return items.reduce(
    (acc, it) => {
      const e = ecoImpact(it);
      return { water: acc.water + e.water, co2: +(acc.co2 + e.co2).toFixed(1), waste: +(acc.waste + e.waste).toFixed(2), items: acc.items + 1 };
    },
    { water: 0, co2: 0, waste: 0, items: 0 }
  );
}

/** Heuristic price suggestion used when no AI endpoint is configured. */
const BRAND_TIER: Record<string, number> = { premium: 0.45, mid: 0.35, value: 0.25 };
const PREMIUM = ["sabyasachi", "nalli", "zara", "levi", "raymond", "fabindia", "ada", "andamen", "uniqlo", "marks"];
const MID = ["biba", "w", "global desi", "manyavar", "h&m", "only", "decathlon", "mothercare"];
const CONDITION_MULT = { "Brand New": 1, "Like New": 0.85, Good: 0.65, Used: 0.45 } as const;

export function suggestPrice(input: { brand: string; originalPrice?: number | null; condition: keyof typeof CONDITION_MULT; category: Category }) {
  const b = input.brand.toLowerCase();
  const tier = PREMIUM.some((p) => b.includes(p)) ? "premium" : MID.some((p) => b.includes(p)) ? "mid" : "value";
  const base = input.originalPrice || { saree: 4000, lehenga: 9000, jeans: 2200, jacket: 3000, kurti: 1500, kurta: 1600, dress: 1800, shirt: 1500, tshirt: 700, hoodie: 1800 }[input.category];
  const mid = base * BRAND_TIER[tier] * CONDITION_MULT[input.condition];
  const round = (n: number) => Math.max(99, Math.round(n / 50) * 50);
  return { low: round(mid * 0.85), mid: round(mid), high: round(mid * 1.2), tier, confidence: input.originalPrice ? 0.86 : 0.68 };
}

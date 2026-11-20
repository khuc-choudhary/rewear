import type { Category, Condition, Gender, Mode } from "./types";

export const MODES: Record<Mode, { label: string; verb: string; cta: string; blurb: string; bg: string; text: string; ring: string; chip: string }> = {
  resell: { label: "Resell", verb: "Sell", cta: "Buy now", blurb: "Turn your closet into cash. Fair prices, zero haggling stress.", bg: "bg-terracotta", text: "text-terracotta-700 dark:text-terracotta-300", ring: "ring-terracotta", chip: "bg-terracotta text-forest-950" },
  swap: { label: "Swap", verb: "Swap", cta: "Offer swap", blurb: "Trade a piece you’re tired of for one you’ll love. No money involved.", bg: "bg-butter", text: "text-[#8A6A1C] dark:text-butter", ring: "ring-butter", chip: "bg-butter text-forest-900" },
  donate: { label: "Donate", verb: "Donate", cta: "Claim for free", blurb: "Give freely to neighbours and NGOs. Earn ReCoins for every kind act.", bg: "bg-sage", text: "text-forest-500 dark:text-sage", ring: "ring-sage", chip: "bg-sage text-forest-900" },
};

export const CONDITIONS: Condition[] = ["Brand New", "Like New", "Good", "Used"];
export const CONDITION_STYLE: Record<Condition, string> = {
  "Brand New": "bg-forest text-cream",
  "Like New": "bg-sage-300 text-forest-900",
  Good: "bg-butter-300 text-forest-900",
  Used: "bg-cream-300 text-forest-900",
};
export const GENDERS: Gender[] = ["Women", "Men", "Unisex", "Kids"];
export const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "28", "30", "32", "34", "40", "42", "Free Size", "0-6M", "4-5Y", "6-7Y", "10-12Y"];
export const CITIES = ["Ahmedabad", "Mumbai", "Delhi", "Bengaluru", "Pune", "Jaipur"];
export const CATEGORIES: { value: Category; label: string }[] = [
  { value: "kurti", label: "Kurtis" },
  { value: "kurta", label: "Kurtas" },
  { value: "saree", label: "Sarees" },
  { value: "lehenga", label: "Lehengas" },
  { value: "jeans", label: "Jeans" },
  { value: "tshirt", label: "T-shirts" },
  { value: "shirt", label: "Shirts" },
  { value: "dress", label: "Dresses" },
  { value: "jacket", label: "Jackets" },
  { value: "hoodie", label: "Hoodies & Knits" },
];

export const RECOIN_RULES = { donate: 50, swap: 30, resell: 10, claim: 5 } as const;

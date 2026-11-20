import { NextResponse } from "next/server";
import { suggestPrice } from "@/lib/eco";

/**
 * AI price suggestion.
 * Currently a transparent heuristic (brand tier × condition × category baseline).
 * To use a vision model, send the cover photo URL + brand here and return the same shape:
 * { low, mid, high, tier, confidence }.
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const result = suggestPrice({
    brand: String(body.brand ?? ""),
    originalPrice: body.originalPrice ? Number(body.originalPrice) : null,
    condition: ["Brand New", "Like New", "Good", "Used"].includes(body.condition) ? body.condition : "Good",
    category: body.category ?? "tshirt",
  });
  return NextResponse.json(result);
}

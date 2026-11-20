import type { Metadata } from "next";
import { SwapClient } from "./swap-client";

export const metadata: Metadata = { title: "Swap Zone" };

export default function SwapPage() {
  return <SwapClient />;
}

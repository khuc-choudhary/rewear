import type { Metadata } from "next";
import { ListClient } from "./list-client";

export const metadata: Metadata = { title: "List an item" };

export default function ListPage() {
  return <ListClient />;
}

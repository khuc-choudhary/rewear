import type { Metadata } from "next";
import { itemById } from "@/lib/mock";
import { ItemClient } from "./item-client";

export function generateMetadata({ params }: { params: { id: string } }): Metadata {
  const item = itemById(params.id);
  return item ? { title: item.title, description: item.description } : { title: "Item" };
}

export default function ItemPage({ params }: { params: { id: string } }) {
  return <ItemClient id={params.id} />;
}

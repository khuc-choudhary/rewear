import Link from "next/link";
import { EmptyState } from "@/components/layout/empty-state";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container max-w-2xl pb-10 pt-40">
      <EmptyState title="This hanger is empty" body="The page or item you’re looking for has found a new home (or never existed)." action={<Button asChild><Link href="/explore">Explore pre-loved finds</Link></Button>} />
    </div>
  );
}

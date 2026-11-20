import { EmptyHanger } from "./doodles";

export function EmptyState({ title, body, action }: { title: string; body: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-4xl border border-dashed border-forest/20 px-6 py-16 text-center dark:border-cream/20">
      <EmptyHanger className="h-36 w-48" />
      <h3 className="mt-6 font-display text-3xl">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">{body}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

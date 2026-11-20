import { Badge } from "@/components/ui/badge";
import { CONDITION_STYLE, MODES } from "@/lib/constants";
import type { Condition, Mode } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Gift, Repeat2, Tag } from "lucide-react";

export const MODE_ICON = { resell: Tag, swap: Repeat2, donate: Gift } as const;

export function ModeChip({ mode, className }: { mode: Mode; className?: string }) {
  const Icon = MODE_ICON[mode];
  return (
    <Badge className={cn(MODES[mode].chip, "shadow-sm", className)}>
      <Icon className="h-3 w-3" aria-hidden /> {MODES[mode].label}
    </Badge>
  );
}

export function ConditionBadge({ condition, className }: { condition: Condition; className?: string }) {
  return <Badge className={cn(CONDITION_STYLE[condition], className)}>{condition}</Badge>;
}

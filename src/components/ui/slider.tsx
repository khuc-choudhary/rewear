"use client";
import * as SliderPrimitive from "@radix-ui/react-slider";
import * as React from "react";
import { cn } from "@/lib/utils";

export const Slider = React.forwardRef<React.ElementRef<typeof SliderPrimitive.Root>, React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root>>(({ className, ...props }, ref) => (
  <SliderPrimitive.Root ref={ref} className={cn("relative flex w-full touch-none select-none items-center py-2", className)} {...props}>
    <SliderPrimitive.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-cream-300 dark:bg-forest-800">
      <SliderPrimitive.Range className="absolute h-full bg-terracotta" />
    </SliderPrimitive.Track>
    {(props.value ?? props.defaultValue ?? [0]).map((_, i) => (
      <SliderPrimitive.Thumb key={i} aria-label={i === 0 ? "Minimum" : "Maximum"} className="block h-5 w-5 rounded-full border-2 border-terracotta bg-cream shadow transition hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
    ))}
  </SliderPrimitive.Root>
));
Slider.displayName = "Slider";

import { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  variant?: "default" | "outline" | "inverted";
};

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center rounded-full px-3 py-1 text-[11px] uppercase tracking-[0.24em]",
        variant === "default" && "bg-primary text-primary-foreground",
        variant === "outline" && "border border-border bg-transparent text-foreground",
        variant === "inverted" && "bg-white/10 text-stone-100",
        className,
      )}
      {...props}
    />
  );
}

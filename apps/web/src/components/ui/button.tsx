import type * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot as SlotPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

const buttonVariants = cva("btn", {
  variants: {
    variant: {
      default: "btn-default",
      destructive: "btn-destructive",
      // Keep `hover:text-accent-foreground` in `@layer utilities`: callers that
      // pass a resting text utility (e.g. `text-muted-foreground` on the search
      // trigger or header "More" button) outrank `@layer components` even on
      // `:hover`, which would leave muted text over `bg-accent` (< 4.5:1).
      outline: "btn-outline hover:text-accent-foreground",
      secondary: "btn-secondary",
      ghost: "btn-ghost hover:text-accent-foreground",
      link: "btn-link",
    },
    size: {
      default: "btn-size-default",
      sm: "btn-size-sm",
      lg: "btn-size-lg",
      icon: "btn-size-icon",
      "icon-sm": "btn-size-icon-sm",
      "icon-lg": "btn-size-icon-lg",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "default",
  },
});

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? SlotPrimitive.Slot : "button";

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };

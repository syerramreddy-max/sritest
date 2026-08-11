import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground",
        secondary: "border-transparent bg-secondary text-secondary-foreground",
        outline: "text-foreground",
        // Clinical severity variants
        high: "border-transparent bg-clinical-high/15 text-clinical-high",
        moderate: "border-transparent bg-clinical-moderate/15 text-clinical-moderate",
        low: "border-transparent bg-clinical-low/15 text-clinical-low",
        info: "border-transparent bg-clinical-info/15 text-clinical-info",
        draft:
          "border-clinical-moderate/40 bg-clinical-moderate/10 text-clinical-moderate",
        staged: "border-transparent bg-clinical-low/15 text-clinical-low",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };

"use client";

import * as React from "react";

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "destructive" | "outline";
}

function Badge({ className, variant = "default", ...props }: BadgeProps, ref: React.Ref<HTMLDivElement>) {
  const variants: Record<string, string> = {
    default: "border-transparent bg-[#1b1c1e] text-white",
    secondary: "border-transparent bg-[#111214] text-[#9c9c9d]",
    destructive: "border-transparent bg-[#452324] text-[#ff6363]",
    outline: "border-[#363739] bg-transparent text-[#9c9c9d]",
  };
  return (
    <div
      ref={ref}
      className={[
        "inline-flex items-center gap-1.5 rounded-md border px-1.5 py-0.5 font-mono text-[11px] font-normal tracking-[0.05em]",
        variants[variant],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    />
  );
}
export default React.forwardRef<HTMLDivElement, BadgeProps>(Badge);

"use client";

import * as React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  size?: "default" | "sm" | "lg" | "icon";
}

function Button(
  { className, variant = "default", size = "default", ...props }: ButtonProps,
  ref: React.Ref<HTMLButtonElement>,
) {
  const base =
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-transparent text-[13px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50";
  const variants: Record<string, string> = {
    default: "bg-[#e6e6e6] text-[#454647] shadow-[rgba(0,0,0,0.03)_0px_7px_3px_0px,rgba(0,0,0,0.25)_0px_4px_4px_0px] hover:bg-white",
    destructive: "bg-[#452324] text-[#ff6363] border-[#363739] hover:bg-[#552b2c]",
    outline: "border-[#363739] bg-transparent text-[#e6e6e6] hover:bg-[#111214] hover:text-white",
    secondary: "bg-[#111214] text-[#e6e6e6] border-[#363739] hover:bg-[#1b1c1e]",
    ghost: "text-[#9c9c9d] hover:bg-[#111214] hover:text-white",
    link: "min-h-0 rounded-none text-white underline-offset-4 hover:underline",
  };
  const sizes: Record<string, string> = {
    default: "px-4 py-2.5",
    sm: "min-h-9 px-3 text-[13px]",
    lg: "min-h-12 px-6 text-[14px]",
    icon: "h-11 w-11 px-0",
  };
  return (
    <button
      className={[base, variants[variant], sizes[size], className].filter(Boolean).join(" ")}
      ref={ref}
      {...props}
    />
  );
}

export default React.forwardRef<HTMLButtonElement, ButtonProps>(Button);

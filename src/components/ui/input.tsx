"use client";

import * as React from "react";

type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

function Input({ className, ...props }: InputProps, ref: React.Ref<HTMLInputElement>) {
  return (
    <input
      ref={ref}
      autoComplete="off"
      className={[
        "flex h-11 w-full rounded-lg border border-[#363739] bg-[rgba(255,255,255,0.05)] px-3 py-2 text-base text-white transition-colors placeholder:text-[#6a6b6c] hover:border-[#454647] focus-visible:border-[#9c9c9d] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    />
  );
}
export default React.forwardRef<HTMLInputElement, InputProps>(Input);

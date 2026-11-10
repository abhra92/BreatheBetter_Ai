"use client";

import * as React from "react";

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}

function Skeleton({ className = "", ...props }: SkeletonProps, ref: React.Ref<HTMLDivElement>) {
  return (
    <div
      ref={ref as React.Ref<HTMLDivElement>}
      className={[
        "animate-pulse rounded-md bg-muted",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    />
  );
}
export default React.forwardRef<HTMLDivElement, SkeletonProps>(Skeleton);

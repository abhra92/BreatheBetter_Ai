"use client";

import * as React from "react";

type SeparatorProps = React.HTMLAttributes<HTMLHRElement>;

function Separator({ className, ...props }: SeparatorProps, ref: React.Ref<HTMLHRElement>) {
  return (
    <hr
      ref={ref}
      className={["mx-0 border-0 border-t border-border", className].filter(Boolean).join(" ")}
      {...props}
    />
  );
}
export default React.forwardRef<HTMLHRElement, SeparatorProps>(Separator);

import type { ComponentProps } from "react";

export function Card({ className = "", ...props }: ComponentProps<"div">) {
  return (
    <div className={`rounded-card border border-ln bg-sf p-5 ${className}`.trim()} {...props} />
  );
}

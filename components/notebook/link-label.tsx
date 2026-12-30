"use client";

import type { ReactNode } from "react";
import { useLinkStatus } from "next/link";

// The old questions stay on screen until the new ones are ready. Meanwhile the
// clicked link pulses, so the click does not seem lost. Must be inside a <Link>.
export function LinkLabel({ className = "", children }: { className?: string; children: ReactNode }) {
  const { pending } = useLinkStatus();
  return (
    <span className={`${className} ${pending ? "animate-pulse motion-reduce:animate-none motion-reduce:opacity-60" : ""}`.trim()}>
      {children}
    </span>
  );
}

"use client";

import { Printer } from "lucide-react";

/**
 * Triggers window.print() for pages that use print CSS to isolate a table.
 */
export function PrintTableButton({ label = "Print table" }: { label?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print inline-flex items-center gap-1.5 rounded-lg border border-border/80 bg-background px-2.5 py-1.5 text-[12px] font-semibold text-foreground transition hover:border-zinc-400"
    >
      <Printer className="size-3.5" aria-hidden="true" />
      {label}
    </button>
  );
}

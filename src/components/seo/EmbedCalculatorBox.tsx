"use client";

import { useId, useState } from "react";
import { Check, Copy } from "lucide-react";
import { SITE_NAME, SITE_URL } from "@/lib/site";

type Props = {
  /** Absolute path, e.g. /math/unit-converter */
  path: string;
  /** Display name used in the back-link, e.g. Unit Converter */
  name: string;
};

/**
 * Read-only iframe embed snippet + copy control for calculator pages.
 */
export function EmbedCalculatorBox({ path, name }: Props) {
  const textareaId = useId();
  const [copied, setCopied] = useState(false);
  const canonical = `${SITE_URL.replace(/\/$/, "")}${path.startsWith("/") ? path : `/${path}`}`;
  const embedCode = `<iframe src="${canonical}" title="${name}" width="100%" height="700" loading="lazy" style="border:0;border-radius:12px;max-width:100%"></iframe>
<p><a href="${canonical}">${name} by ${SITE_NAME}</a></p>`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(embedCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section
      aria-labelledby="embed-calculator-heading"
      className="no-print rounded-xl border border-border/80 bg-panel p-5 shadow-card sm:p-6"
    >
      <h2
        id="embed-calculator-heading"
        className="text-lg font-semibold tracking-tight text-foreground sm:text-xl"
      >
        Embed this calculator
      </h2>
      <p className="mt-2 text-[14px] leading-relaxed text-muted">
        Paste this HTML on your site. It loads the live calculator and includes a
        text link back to {SITE_NAME}.
      </p>
      <label htmlFor={textareaId} className="sr-only">
        Embed code for {name}
      </label>
      <textarea
        id={textareaId}
        readOnly
        rows={5}
        value={embedCode}
        className="mt-4 w-full resize-y rounded-lg border border-border/80 bg-background px-3 py-2 font-mono text-[12px] leading-relaxed text-zinc-800"
      />
      <button
        type="button"
        onClick={handleCopy}
        className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-border/80 bg-background px-3 py-1.5 text-[12px] font-semibold text-foreground transition hover:border-zinc-400"
      >
        {copied ? (
          <Check className="size-3.5" aria-hidden="true" />
        ) : (
          <Copy className="size-3.5" aria-hidden="true" />
        )}
        {copied ? "Copied" : "Copy embed code"}
      </button>
    </section>
  );
}

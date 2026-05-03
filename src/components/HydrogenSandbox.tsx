"use client";

import { useState } from "react";

export function HydrogenSandbox({
  // Path inside the official hydrogen monorepo. The skeleton template lives at
  // templates/skeleton on the main branch.
  filePath,
  branch = "main",
  height = 520,
  label,
}: {
  filePath?: string;
  branch?: string;
  height?: number;
  label?: string;
}) {
  const [loaded, setLoaded] = useState(false);
  const base = `https://stackblitz.com/github/Shopify/hydrogen/tree/${branch}/templates/skeleton`;
  const params = new URLSearchParams({
    embed: "1",
    view: "editor",
    hideExplorer: "0",
    hideNavigation: "0",
    theme: "dark",
  });
  if (filePath) params.set("file", filePath);
  const src = `${base}?${params.toString()}`;
  const openUrl = `${base.replace("https://stackblitz.com/github/", "https://stackblitz.com/github/")}?${params.toString()}`;

  return (
    <div className="my-6 overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800">
      <div className="flex items-center justify-between border-b border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
        <span>
          <span className="font-medium">Hydrogen sandbox</span>
          {label ? <span className="ml-2 text-zinc-500">— {label}</span> : null}
        </span>
        <a
          href={openUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[11px] font-mono text-sky-600 hover:underline dark:text-sky-400"
        >
          open in stackblitz ↗
        </a>
      </div>
      {loaded ? (
        <iframe
          src={src}
          title={label ?? "Hydrogen skeleton sandbox"}
          allow="cross-origin-isolated"
          className="block w-full bg-zinc-950"
          style={{ height }}
        />
      ) : (
        <button
          onClick={() => setLoaded(true)}
          className="flex w-full flex-col items-center justify-center gap-2 bg-zinc-950 py-12 text-sm text-zinc-200 hover:bg-zinc-900"
          style={{ height: Math.min(height, 240) }}
        >
          <span className="rounded-md border border-zinc-700 px-3 py-1.5 text-xs">
            ▶ Load Hydrogen skeleton in StackBlitz
          </span>
          <span className="text-xs text-zinc-500">
            (boots a real Hydrogen project in your browser; takes ~10s)
          </span>
        </button>
      )}
    </div>
  );
}

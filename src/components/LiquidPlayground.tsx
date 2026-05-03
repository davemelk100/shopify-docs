"use client";

import { useEffect, useMemo, useState } from "react";
import { Liquid } from "liquidjs";

const engine = new Liquid({
  cache: false,
  jsTruthy: true,
});

// Register a few common Shopify-style filters that don't exist in stock liquidjs.
engine.registerFilter("money", (val: unknown) => {
  const n = typeof val === "number" ? val : Number(val);
  if (!Number.isFinite(n)) return String(val ?? "");
  return `$${(n / 100).toFixed(2)}`;
});

engine.registerFilter("handleize", (val: unknown) =>
  String(val ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, ""),
);

engine.registerFilter("img_url", (val: unknown, size?: string) => {
  const url = String(val ?? "");
  return size ? `${url}?w=${size.replace(/x.*/, "")}` : url;
});

export function LiquidPlayground({
  initialTemplate,
  initialContext = {},
  height = 200,
}: {
  initialTemplate: string;
  initialContext?: Record<string, unknown>;
  height?: number;
}) {
  const [template, setTemplate] = useState(initialTemplate);
  const [contextStr, setContextStr] = useState(() =>
    JSON.stringify(initialContext, null, 2),
  );
  const [output, setOutput] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  const parsedContext = useMemo(() => {
    try {
      const v = JSON.parse(contextStr || "{}");
      return { ok: true as const, value: v };
    } catch (e) {
      return { ok: false as const, message: (e as Error).message };
    }
  }, [contextStr]);

  useEffect(() => {
    let cancelled = false;
    if (!parsedContext.ok) {
      setError(`Invalid JSON: ${parsedContext.message}`);
      setOutput("");
      return;
    }
    engine
      .parseAndRender(template, parsedContext.value)
      .then((rendered) => {
        if (cancelled) return;
        setOutput(rendered);
        setError(null);
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        setError((e as Error).message);
        setOutput("");
      });
    return () => {
      cancelled = true;
    };
  }, [template, parsedContext]);

  return (
    <div className="my-6 overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800">
      <div className="flex items-center justify-between border-b border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs uppercase tracking-wider text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
        <span>Liquid playground</span>
        <span className="font-mono text-[10px]">live • edit either side</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2">
        <div className="border-b border-zinc-200 md:border-b-0 md:border-r dark:border-zinc-800">
          <div className="border-b border-zinc-200 px-3 py-1 text-[11px] font-mono text-zinc-500 dark:border-zinc-800">
            template.liquid
          </div>
          <textarea
            value={template}
            onChange={(e) => setTemplate(e.target.value)}
            spellCheck={false}
            className="block w-full resize-y bg-zinc-950 p-3 font-mono text-sm leading-6 text-zinc-100 outline-none"
            style={{ minHeight: height }}
          />
        </div>
        <div>
          <div className="border-b border-zinc-200 px-3 py-1 text-[11px] font-mono text-zinc-500 dark:border-zinc-800">
            context.json
          </div>
          <textarea
            value={contextStr}
            onChange={(e) => setContextStr(e.target.value)}
            spellCheck={false}
            className="block w-full resize-y bg-zinc-950 p-3 font-mono text-sm leading-6 text-zinc-100 outline-none"
            style={{ minHeight: height }}
          />
        </div>
      </div>
      <div className="border-t border-zinc-200 bg-white p-3 text-sm dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mb-1 text-[11px] font-mono uppercase tracking-wider text-zinc-500">
          output
        </div>
        {error ? (
          <pre className="whitespace-pre-wrap font-mono text-sm text-red-600 dark:text-red-400">
            {error}
          </pre>
        ) : (
          <pre className="whitespace-pre-wrap font-mono text-sm text-zinc-900 dark:text-zinc-100">
            {output || <span className="text-zinc-400">(empty)</span>}
          </pre>
        )}
      </div>
    </div>
  );
}

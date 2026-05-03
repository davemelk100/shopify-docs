type Lang = "liquid" | "tsx" | "ts" | "graphql" | "json" | "bash" | "css";

export function CodeBlock({
  lang,
  title,
  children,
}: {
  lang: Lang;
  title?: string;
  children: string;
}) {
  return (
    <figure className="my-5 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-950 dark:border-zinc-800">
      <figcaption className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900 px-4 py-1.5 text-xs text-zinc-400">
        <span className="font-mono">{title ?? lang}</span>
        <span className="font-mono uppercase tracking-wider text-zinc-500">
          {lang}
        </span>
      </figcaption>
      <pre className="overflow-x-auto px-4 py-3 text-sm leading-6 text-zinc-100">
        <code className="font-mono">{children}</code>
      </pre>
    </figure>
  );
}

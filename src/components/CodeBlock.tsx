import { getHighlighter } from "@/lib/highlighter";

type Lang = "liquid" | "tsx" | "ts" | "graphql" | "json" | "bash" | "css";

export async function CodeBlock({
  lang,
  title,
  children,
}: {
  lang: Lang;
  title?: string;
  children: string;
}) {
  const highlighter = await getHighlighter();
  const html = highlighter.codeToHtml(children, {
    lang,
    theme: "github-dark",
  });

  return (
    <figure className="my-5 overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800">
      <figcaption className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900 px-4 py-1.5 text-xs text-zinc-400">
        <span className="font-mono">{title ?? lang}</span>
        <span className="font-mono uppercase tracking-wider text-zinc-500">
          {lang}
        </span>
      </figcaption>
      <div
        className="shiki-host text-sm leading-6"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </figure>
  );
}

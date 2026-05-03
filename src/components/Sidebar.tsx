import Link from "next/link";
import { lessonsByTopic } from "@/lessons";

function Group({
  title,
  topic,
}: {
  title: string;
  topic: "liquid" | "hydrogen";
}) {
  const items = lessonsByTopic(topic);
  return (
    <div className="mt-6 first:mt-0">
      <div className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
        {title}
      </div>
      <ul className="space-y-0.5">
        {items.map((l) => (
          <li key={l.slug}>
            <Link
              href={`/lessons/${l.slug}`}
              className="block rounded px-3 py-1.5 text-sm text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-zinc-50"
            >
              <span className="mr-2 font-mono text-[11px] text-zinc-400">
                {String(l.order).padStart(2, "0")}
              </span>
              {l.title.replace(/^(Liquid|Hydrogen):\s*/, "")}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Sidebar() {
  return (
    <aside className="hidden w-72 shrink-0 border-r border-zinc-200 bg-white px-4 py-6 dark:border-zinc-800 dark:bg-zinc-950 md:block">
      <Link href="/" className="block px-3 pb-2">
        <div className="text-lg font-semibold tracking-tight">
          Shopify <span className="text-zinc-400">/</span> Tutor
        </div>
        <div className="text-xs text-zinc-500">
          Liquid &amp; Hydrogen, hands-on
        </div>
      </Link>
      <nav>
        <Group title="Liquid" topic="liquid" />
        <Group title="Hydrogen" topic="hydrogen" />
      </nav>
      <div className="mt-10 border-t border-zinc-200 px-3 pt-4 text-[11px] leading-5 text-zinc-500 dark:border-zinc-800">
        Liquid playground: in-browser{" "}
        <a
          href="https://liquidjs.com"
          className="underline"
          target="_blank"
          rel="noreferrer"
        >
          liquidjs
        </a>
        .<br />
        Hydrogen sandboxes: live{" "}
        <a
          href="https://stackblitz.com"
          className="underline"
          target="_blank"
          rel="noreferrer"
        >
          StackBlitz
        </a>{" "}
        of the official skeleton.
      </div>
    </aside>
  );
}

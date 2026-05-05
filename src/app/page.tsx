import Link from "next/link";
import { lessons, lessonsByTopic } from "@/lessons";

export default function Home() {
  const liquid = lessonsByTopic("liquid");
  const hydrogen = lessonsByTopic("hydrogen");
  const ai = lessonsByTopic("ai");

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <header className="mb-10">
        <p className="mb-2 text-xs font-mono uppercase tracking-wider text-zinc-500">
          Shopify development, hands-on
        </p>
        <h1 className="text-4xl font-semibold tracking-tight">
          Learn Liquid &amp; Hydrogen
        </h1>
        <p className="mt-3 max-w-2xl text-lg leading-7 text-zinc-600 dark:text-zinc-400">
          Two paths to a Shopify storefront. This guide covers both — Liquid for
          themes that merchants edit in the admin, and Hydrogen for headless
          React storefronts running on Oxygen. Every Liquid lesson has a live
          playground; every Hydrogen lesson boots the official skeleton in your
          browser.
        </p>
      </header>

      <section className="mb-10">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-xl font-semibold">Liquid</h2>
          <span className="text-xs text-zinc-500">{liquid.length} lessons</span>
        </div>
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {liquid.map((l) => (
            <li key={l.slug}>
              <Link
                href={`/lessons/${l.slug}`}
                className="block rounded-lg border border-zinc-200 bg-white p-4 transition hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-600"
              >
                <div className="text-xs font-mono text-zinc-400">
                  {String(l.order).padStart(2, "0")}
                </div>
                <div className="mt-1 font-medium">
                  {l.title.replace(/^Liquid:\s*/, "")}
                </div>
                <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                  {l.summary}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mb-10">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-xl font-semibold">Hydrogen</h2>
          <span className="text-xs text-zinc-500">
            {hydrogen.length} lessons
          </span>
        </div>
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {hydrogen.map((l) => (
            <li key={l.slug}>
              <Link
                href={`/lessons/${l.slug}`}
                className="block rounded-lg border border-zinc-200 bg-white p-4 transition hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-600"
              >
                <div className="text-xs font-mono text-zinc-400">
                  {String(l.order).padStart(2, "0")}
                </div>
                <div className="mt-1 font-medium">
                  {l.title.replace(/^Hydrogen:\s*/, "")}
                </div>
                <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                  {l.summary}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mb-10">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-xl font-semibold">AI integration</h2>
          <span className="text-xs text-zinc-500">{ai.length} lessons</span>
        </div>
        <p className="mb-3 text-sm text-zinc-600 dark:text-zinc-400">
          Where LLMs plug into a Shopify build — Magic, MCP, custom apps with
          the Anthropic SDK, and the build-time pattern for AI-generated
          theme content.
        </p>
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {ai.map((l) => (
            <li key={l.slug}>
              <Link
                href={`/lessons/${l.slug}`}
                className="block rounded-lg border border-zinc-200 bg-white p-4 transition hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-600"
              >
                <div className="text-xs font-mono text-zinc-400">
                  {String(l.order).padStart(2, "0")}
                </div>
                <div className="mt-1 font-medium">
                  {l.title.replace(/^AI(?: on Shopify)?:\s*/, "")}
                </div>
                <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                  {l.summary}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-lg border border-zinc-200 bg-white p-5 text-sm leading-6 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
        <p className="font-medium text-zinc-900 dark:text-zinc-100">
          How to use this
        </p>
        <p className="mt-2">
          Read the lesson, edit the playground, change the JSON, and watch the
          output. The Liquid runtime is real (
          <a
            href="https://liquidjs.com"
            className="underline"
            target="_blank"
            rel="noreferrer"
          >
            liquidjs
          </a>
          ), so most of what you write here is the same as what you'd write in
          a real theme. The Hydrogen sandboxes pull the official skeleton from{" "}
          <a
            href="https://github.com/Shopify/hydrogen"
            className="underline"
            target="_blank"
            rel="noreferrer"
          >
            Shopify/hydrogen
          </a>{" "}
          via StackBlitz — boot one and you can edit it like a normal IDE.
        </p>
        <p className="mt-3 text-xs text-zinc-500">
          {lessons.length} lessons total · estimated read: ~25 minutes · doing:
          a weekend.
        </p>
      </section>
    </div>
  );
}

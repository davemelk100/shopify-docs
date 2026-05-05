import Link from "next/link";
import { notFound } from "next/navigation";
import { findLesson, lessons, lessonNeighbors } from "@/lessons";
import type { Metadata } from "next";

export async function generateStaticParams() {
  return lessons.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata(
  props: PageProps<"/lessons/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const lesson = findLesson(slug);
  if (!lesson) return { title: "Lesson not found" };
  return {
    title: `${lesson.title} — Shopify Tutor`,
    description: lesson.summary,
  };
}

export default async function LessonPage(props: PageProps<"/lessons/[slug]">) {
  const { slug } = await props.params;
  const lesson = findLesson(slug);
  if (!lesson) notFound();

  const { prev, next } = lessonNeighbors(slug);
  const Body = lesson.Body;

  return (
    <article className="mx-auto max-w-3xl px-6 py-10">
      <nav className="mb-4 text-xs">
        <Link href="/" className="text-zinc-500 hover:underline">
          Home
        </Link>
        <span className="mx-2 text-zinc-400">/</span>
        <span className="font-mono uppercase tracking-wider text-zinc-500">
          {lesson.topic}
        </span>
      </nav>

      <header className="mb-8 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <h1 className="text-3xl font-semibold tracking-tight">
          {lesson.title.replace(/^(Liquid|Hydrogen|AI(?: on Shopify)?):\s*/, "")}
        </h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          {lesson.summary}
        </p>
      </header>

      <div className="prose">
        <Body />
      </div>

      <footer className="mt-12 grid grid-cols-2 gap-4 border-t border-zinc-200 pt-6 text-sm dark:border-zinc-800">
        <div>
          {prev ? (
            <Link
              href={`/lessons/${prev.slug}`}
              className="block rounded border border-zinc-200 px-4 py-3 hover:border-zinc-400 dark:border-zinc-800 dark:hover:border-zinc-600"
            >
              <div className="text-xs text-zinc-500">← Previous</div>
              <div className="mt-0.5 font-medium">
                {prev.title.replace(/^(Liquid|Hydrogen|AI(?: on Shopify)?):\s*/, "")}
              </div>
            </Link>
          ) : null}
        </div>
        <div>
          {next ? (
            <Link
              href={`/lessons/${next.slug}`}
              className="block rounded border border-zinc-200 px-4 py-3 text-right hover:border-zinc-400 dark:border-zinc-800 dark:hover:border-zinc-600"
            >
              <div className="text-xs text-zinc-500">Next →</div>
              <div className="mt-0.5 font-medium">
                {next.title.replace(/^(Liquid|Hydrogen|AI(?: on Shopify)?):\s*/, "")}
              </div>
            </Link>
          ) : null}
        </div>
      </footer>
    </article>
  );
}

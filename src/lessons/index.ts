import * as l01 from "./liquid-01-intro";
import * as l02 from "./liquid-02-output-filters";
import * as l03 from "./liquid-03-control-flow";
import * as l04 from "./liquid-04-sections";
import * as h01 from "./hydrogen-01-intro";
import * as h02 from "./hydrogen-02-storefront-api";
import * as h03 from "./hydrogen-03-routes-loaders";
import * as h04 from "./hydrogen-04-cart";
import * as a01 from "./ai-01-overview";
import * as a02 from "./ai-02-tool-calling";
import * as a03 from "./ai-03-content";
import * as a04 from "./ai-04-mcp";
import type { Lesson, LessonMeta, LessonTopic } from "./types";

const modules = [l01, l02, l03, l04, h01, h02, h03, h04, a01, a02, a03, a04];

const topicOrder: Record<LessonTopic, number> = {
  liquid: 0,
  hydrogen: 1,
  ai: 2,
};

export const lessons: Lesson[] = modules
  .map((m) => ({ ...m.meta, Body: m.Body }))
  .sort((a, b) => {
    if (a.topic === b.topic) return a.order - b.order;
    return topicOrder[a.topic] - topicOrder[b.topic];
  });

export const lessonsByTopic = (topic: LessonTopic): LessonMeta[] =>
  lessons.filter((l) => l.topic === topic);

export const findLesson = (slug: string): Lesson | undefined =>
  lessons.find((l) => l.slug === slug);

export const lessonNeighbors = (slug: string) => {
  const i = lessons.findIndex((l) => l.slug === slug);
  return {
    prev: i > 0 ? lessons[i - 1] : undefined,
    next: i >= 0 && i < lessons.length - 1 ? lessons[i + 1] : undefined,
  };
};

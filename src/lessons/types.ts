import type { ComponentType } from "react";

export type LessonTopic = "liquid" | "hydrogen" | "ai";

export type LessonMeta = {
  slug: string;
  title: string;
  topic: LessonTopic;
  order: number;
  summary: string;
};

export type Lesson = LessonMeta & {
  Body: ComponentType;
};

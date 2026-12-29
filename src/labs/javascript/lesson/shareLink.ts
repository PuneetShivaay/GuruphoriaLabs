import { z } from "zod";
import { limits } from "../engine/model";
import type { LessonContent } from "./lessons";
const payload = z.strictObject({
  v: z.literal(1),
  example: z.string().min(1).max(100),
  source: z.string().min(1).max(limits.source).optional(),
});
const prefix = "#share=";
export function fragment(example: string, source?: string) {
  return (
    prefix +
    encodeURIComponent(JSON.stringify(payload.parse({ v: 1, example, source })))
  );
}
export function readShare(hash: string, lesson: LessonContent) {
  if (!hash.startsWith(prefix) || hash.length > 150000) return;
  try {
    const data = payload.parse(
      JSON.parse(decodeURIComponent(hash.slice(prefix.length))),
    );
    const choice = lesson.examples.findIndex((e) => e.id === data.example);
    const item = lesson.examples[choice];
    if (item) return { choice, source: data.source ?? item.source };
  } catch {
    return;
  }
}

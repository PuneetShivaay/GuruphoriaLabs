import { reactSchema, mergeReact, blankReact } from "./reactHistory";
import { learningModes, playbackSpeeds } from "../learning/options";
import { z } from "zod";
import { published } from "../catalogue/catalogue";
import { grade } from "../prediction/scoring";
import { questionFor } from "../../labs/javascript/lesson/questions";

export const engineVersion = 1,
  lessonVersion = 1;
export const topicFor = (lesson: string) =>
  published.find((t) => t.content.id === lesson);
export const exampleFor = (lesson: string, example: string) =>
  topicFor(lesson)?.content.examples.find((item) => item.id === example);
const lesson = z
  .string()
  .max(100)
  .refine((id) => !!topicFor(id));
const example = z.string().max(100);
const mark = z
  .strictObject({ lesson, example: example.nullable() })
  .refine((m) => m.example === null || !!exampleFor(m.lesson, m.example));
const selection = z.array(z.string().max(256)).max(32);
const answer = z.strictObject({
  typed: z.boolean().optional(),
  id: example,
  selection,
  difference: z.int().min(-1).max(31),
});
function validAnswer(id: string, a: z.infer<typeof answer>) {
  const item = exampleFor(id, a.id);
  if (!item) return false;
  try {
    return (
      grade(questionFor(item), a.selection, a.typed).difference === a.difference
    );
  } catch {
    return false;
  }
}
const record = {
  uid: z.uuid(),
  at: z.int().nonnegative().max(8640000000000000),
};
const attempt = answer
  .extend({ ...record, lesson })
  .refine((a) => validAnswer(a.lesson, a));
const draft = z
  .strictObject({
    lesson,
    example,
    source: z.string().max(100000),
    mode: z.enum(learningModes),
    step: z.int().min(0).max(999),
    speed: z
      .number()
      .refine((speed) => playbackSpeeds.some((value) => value === speed)),
    result: answer.nullable(),
    engine: z.int().positive(),
    version: z.int().positive(),
    at: record.at,
  })
  .refine(
    (d) =>
      !!exampleFor(d.lesson, d.example) &&
      (!d.result ||
        (d.mode === "Predict" &&
          d.result.id === d.example &&
          validAnswer(d.lesson, d.result))),
  );
const save = z.strictObject({
  uid: record.uid,
  name: z.string().trim().min(1).max(80),
  draft,
});
export type Draft = z.infer<typeof draft>;
export type Mark = z.infer<typeof mark>;
export type Saved = z.infer<typeof save>;
export const keyOf = (m: Mark) => m.lesson + "/" + (m.example ?? "");
function unique<T>(list: T[], key: (item: T) => string) {
  return new Set(list.map(key)).size === list.length;
}
export const historySchema = z.strictObject({
  react: reactSchema.optional(),
  completed: z
    .array(lesson)
    .max(500)
    .refine((a) => new Set(a).size === a.length),
  drafts: z
    .array(draft)
    .max(500)
    .refine((a) => unique(a, keyOf)),
  marks: z
    .array(mark)
    .max(1000)
    .refine((a) => unique(a, keyOf)),
  saves: z
    .array(save)
    .max(500)
    .refine((a) => unique(a, (s) => s.uid)),
  attempts: z
    .array(attempt)
    .max(10000)
    .refine((a) => unique(a, (s) => s.uid)),
  tour: z.boolean(),
});
export const backupSchema = z
  .strictObject({
    product: z.literal("GuruphoriaLabs"),
    format: z.union([z.literal(1), z.literal(2)]),
    preferences: z.strictObject({
      language: z.enum(["en", "hi-Latn"]),
      theme: z.enum(["light", "dark"]),
    }),
    history: historySchema,
  })
  .refine((b) => (b.format === 2) === (b.history.react !== undefined));
export type Backup = z.infer<typeof backupSchema>;
export type History = z.infer<typeof historySchema>;
// Leave room for the backup envelope in the 10 MiB import budget.
export function fits(history: History) {
  if (
    (history.react &&
      (history.react.drafts.some((d) => d.source.length > 20000) ||
        history.react.saves.length > 500 ||
        history.react.attempts.length > 10000 ||
        history.react.scores.length > 10000)) ||
    history.saves.length > 500 ||
    history.attempts.length > 10000 ||
    history.drafts.some((d) => d.source.length > 100000)
  )
    return false;
  if (
    !history.react &&
    history.saves.length < 6 &&
    history.attempts.length < 1000 &&
    history.drafts.length <= 8 &&
    history.saves.every((s) => s.draft.source.length <= 12000)
  )
    return true;
  return new Blob([JSON.stringify(history)]).size <= 10 * 1024 * 1024 - 512;
}
export function empty(): History {
  return {
    completed: [],
    drafts: [],
    marks: [],
    saves: [],
    attempts: [],
    tour: true,
  };
}
function union<T>(local: T[], incoming: T[], key: (item: T) => string) {
  const keys = new Set(local.map(key));
  return [...local, ...incoming.filter((item) => !keys.has(key(item)))];
}
export function merge(local: History, incoming: History): History {
  return historySchema.parse({
    completed: [...new Set([...local.completed, ...incoming.completed])],
    drafts: union(local.drafts, incoming.drafts, keyOf),
    marks: union(local.marks, incoming.marks, keyOf),
    saves: union(local.saves, incoming.saves, (s) => s.uid),
    attempts: union(local.attempts, incoming.attempts, (a) => a.uid),
    tour: local.tour,
    ...(incoming.react
      ? { react: mergeReact(local.react ?? blankReact, incoming.react) }
      : local.react
        ? { react: local.react }
        : {}),
  });
}
export function reset(history: History, lessons: string[]): History {
  return {
    ...history,
    completed: history.completed.filter((id) => !lessons.includes(id)),
    drafts: history.drafts.filter((d) => !lessons.includes(d.lesson)),
    attempts: history.attempts.filter((a) => !lessons.includes(a.lesson)),
  };
}
export function remember(h: History, draft: Draft): History {
  return {
    ...h,
    drafts: [draft, ...h.drafts.filter((d) => keyOf(d) !== keyOf(draft))],
  };
}
export function compatible(d: Draft) {
  return d.engine === engineVersion && d.version === lessonVersion;
}

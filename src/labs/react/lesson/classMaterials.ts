import { z } from "zod";
import { limits, type TraceEvent } from "../engine/model";
import { courseLessons, outline } from "./foundations";
import { counterSource } from "./batching";
import { pair } from "./examples";

const strategies = ["replacement", "functional", "mixed"] as const;
const names = ["guided", "practice", "mistake"] as const;
const labels = [
  pair("Guided", "Guide"),
  pair("Practice", "Practice"),
  pair("Mistake", "Galti"),
];
export const classLessons = outline.map(({ id, title, url }) => {
  const lesson = courseLessons.find((item) => item.id === id);
  const examples = names.map((key, i) => ({
    id: lesson ? key : strategies[i]!,
    name: lesson ? labels[i]! : pair(strategies[i]!, strategies[i]!),
    required: i === 0,
    source: lesson ? lesson.examples[i]!.source : counterSource(strategies[i]!),
  }));
  return {
    key: id,
    name: title,
    title: pair(title, title),
    url: url!,
    content: { examples },
    model: lesson?.model,
    clicks: lesson?.clicks ?? 1,
    prompt:
      lesson?.teacher ??
      pair(
        "Why is the button still showing the previous count?",
        "Button par purana count kyun hai?",
      ),
  };
});
export type ClassLesson = (typeof classLessons)[number];
export function classRequest(lesson: ClassLesson, source: string) {
  return {
    source,
    cart: lesson.model === "cart",
    unmount: lesson.model === "timer",
    clicks: Array<number>(lesson.clicks).fill(0),
  };
}
const pauses: Record<string, [TraceEvent["phase"], ReturnType<typeof pair>]> = {
  "1": [
    "render",
    pair("What has Welcome calculated?", "Welcome ne kya banaya?"),
  ],
  "2": [
    "render",
    pair("Which props arrived at Student?", "Student ko kaun se props mile?"),
  ],
  "3": [
    "apply",
    pair(
      "Which value will survive the next render?",
      "Agli render mein kya yaad rahega?",
    ),
  ],
  "4": [
    "queue",
    pair("What does this handler still see?", "Handler abhi kya dekhta hai?"),
  ],
  "5": [
    "apply",
    pair("What is pending before commit?", "Commit se pehle kya pending hai?"),
  ],
  "6": [
    "apply",
    pair("Is the array reference new?", "Array ka reference naya hai?"),
  ],
  "7": ["commit", pair("Did Score render again?", "Score phir render hua?")],
  "8": ["queue", pair("Who owns the next value?", "Agli value kiski hai?")],
  "9": [
    "commit",
    pair("Has the virtual title changed yet?", "Virtual title abhi badla hai?"),
  ],
  "10": [
    "unmount",
    pair("Which timers still need cleanup?", "Kaun se timer abhi hatane hain?"),
  ],
};
export function checkpoint(id: string, trace: TraceEvent[]) {
  const [phase, prompt] = pauses[id]!;
  return {
    prompt,
    index: trace.map((event) => event.phase).lastIndexOf(phase),
  };
}
export const materialSchema = z
  .strictObject({
    version: z.literal(1),
    lesson: z.string(),
    example: z.string(),
    source: z
      .string()
      .min(1)
      .max(limits.source)
      .refine((value) => !!value.trim()),
  })
  .refine((item) =>
    classLessons.some(
      (lesson) =>
        lesson.key === item.lesson &&
        lesson.content.examples.some((example) => example.id === item.example),
    ),
  );
export type Material = z.infer<typeof materialSchema>;
export function parseMaterial(raw: string) {
  if (raw.length > 130000) return null;
  try {
    return materialSchema.parse(JSON.parse(raw));
  } catch {
    return null;
  }
}
export function readShared(hash: string, lesson: string, example: string) {
  if (!hash.startsWith("#demo=") || hash.length > 400000) return null;
  try {
    const item = parseMaterial(decodeURIComponent(hash.slice(6)));
    return item?.lesson === lesson && item.example === example ? item : null;
  } catch {
    return null;
  }
}

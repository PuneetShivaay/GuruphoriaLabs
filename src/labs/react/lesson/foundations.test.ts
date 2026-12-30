import { advancedLessons } from "./advancedLessons";
import { expect, test } from "vitest";
import { interpret } from "../engine/interpret";
import { foundations } from "./foundations";
import { inspectFrame, screenText } from "./frames";
for (const lesson of [...foundations, ...advancedLessons]) {
  test(lesson.title + " predictions match all three runs", () => {
    for (const example of lesson.examples) {
      const result = interpret({
        source: example.source,
        cart: lesson.model === "cart",
        clicks: Array<number>(lesson.clicks).fill(0),
      });
      if (!result.ok) throw Error(result.error.message);
      expect(screenText(result.root)).toBe(example.expected);
      expect(new Set(example.choices).size).toBe(3);
      expect(example.choices).toContain(example.expected);
    }
  });
}

test("rewind separates locals and state from the previous screen", () => {
  const lesson = foundations[2]!;
  const result = interpret({
    source: lesson.examples[0].source,
    clicks: [0, 0],
  });
  if (!result.ok) throw Error(result.error.message);
  const end = result.trace.length - 1;
  expect(inspectFrame(result.trace, end, "en")?.display).toBe(
    "Local 0 / State 2",
  );
  expect(inspectFrame(result.trace, end - 1, "en")).toMatchObject({
    local: "local = 0",
    state: "count = 2",
    display: "Local 0 / State 1",
  });
  expect(inspectFrame(result.trace, 0, "hi-Latn")).toMatchObject({
    display: "—",
    clicks: 0,
    updates: [],
  });
});
test("the like handler keeps its snapshot while two values are queued", () => {
  const lesson = foundations[3]!;
  const result = interpret({ source: lesson.examples[1].source, clicks: [0] });
  if (!result.ok) throw Error(result.error.message);
  const firstApply = result.trace.findIndex((event) => event.phase === "apply");
  expect(inspectFrame(result.trace, firstApply - 1, "en")).toMatchObject({
    state: "likes = 4 · before = 4",
    updates: ["likes ← 6", "before ← 4"],
    display: "Likes 4 / Before 4",
  });
});

import { effectSnapshot } from "./effectLessons";

import { expect, test } from "vitest";
import { interpret } from "../engine/interpret";
import { foundations, courseLessons, outline } from "./foundations";
import { inspectFrame, screenText } from "./frames";
for (const lesson of courseLessons) {
  test(lesson.title + " predictions match all three runs", () => {
    for (const example of lesson.examples) {
      const result = interpret({
        source: example.source,
        unmount: lesson.model === "timer",
        cart: lesson.model === "cart",
        clicks: Array<number>(lesson.clicks).fill(0),
      });
      if (!result.ok) throw Error(result.error.message);
      const effects = effectSnapshot(result.trace);
      expect(
        lesson.model === "timer"
          ? String(effects.timers.length)
          : lesson.model === "title"
            ? effects.title
            : screenText(result.root),
      ).toBe(example.expected);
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

test("the ten lessons have distinct links, ordered pairs and bilingual guidance", () => {
  expect(outline.map((item) => item.id)).toEqual(
    Array.from({ length: 10 }, (_, i) => String(i + 1)),
  );
  expect(new Set(outline.map((item) => item.url)).size).toBe(10);
  expect(new Set(outline.map((item) => item.group)).size).toBe(5);
  for (const item of outline)
    expect(item.url).toMatch(/^\/preview\/react\/[^/]+\/[^/]+$/);
  for (const lesson of courseLessons)
    for (const copy of [
      lesson.goal,
      lesson.teacher,
      lesson.interview,
      lesson.answer,
      lesson.fix,
      ...lesson.examples.map((item) => item.why),
    ]) {
      expect(copy.en.trim()).toBeTruthy();
      expect(copy["hi-Latn"].trim()).toBeTruthy();
    }
});

test("timer frames never reveal future cleanup or retroactively clear old IDs", () => {
  const lesson = courseLessons.find((item) => item.model === "timer")!;
  const result = interpret({
    source: lesson.examples[0].source,
    click: 0,
    unmount: true,
  });
  if (!result.ok) throw Error(result.error.message);
  const changes = result.trace.flatMap((event, index) => {
    if (!("reason" in event) && event.phase !== "unmount") return [];
    const frame = inspectFrame(result.trace, index, "en")!;
    return [
      [
        event.phase,
        frame.effects.unmounted,
        frame.effects.timers.map((timer) => timer.id),
      ],
    ];
  });
  expect(changes).toEqual([
    ["setup", false, [1]],
    ["cleanup", false, []],
    ["setup", false, [2]],
    ["unmount", true, [2]],
    ["cleanup", true, []],
  ]);
});

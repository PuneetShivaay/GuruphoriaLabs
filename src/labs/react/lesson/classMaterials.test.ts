import { test, expect } from "vitest";
import { interpret } from "../engine/interpret";
import {
  classLessons,
  checkpoint,
  classRequest,
  parseMaterial,
  readShared,
} from "./classMaterials";

test("all 30 classroom examples have an authored checkpoint and portable lesson identity", () => {
  expect(classLessons).toHaveLength(10);
  for (const lesson of classLessons) {
    expect(lesson.content.examples).toHaveLength(3);
    for (const example of lesson.content.examples) {
      const result = interpret(classRequest(lesson, example.source));
      if (!result.ok) throw Error(result.error.message);
      const pause = checkpoint(lesson.key, result.trace);
      expect(pause.index).toBeGreaterThanOrEqual(0);
      expect(pause.prompt["hi-Latn"]).toBeTruthy();
      const item = {
        version: 1,
        lesson: lesson.key,
        example: example.id,
        source: example.source,
      };
      expect(
        readShared(
          "#demo=" + encodeURIComponent(JSON.stringify(item)),
          lesson.key,
          example.id,
        ),
      ).toEqual(item);
    }
  }
});
test("reject malformed, oversized, mismatched and unexpected classroom data", () => {
  const valid = {
    version: 1,
    lesson: "5",
    example: "mixed",
    source: "example",
  };
  for (const change of [
    { lesson: "99" },
    { version: 2 },
    { example: "other" },
    { source: " " },
    { source: "x".repeat(20001) },
    { notes: "private" },
  ]) {
    expect(parseMaterial(JSON.stringify({ ...valid, ...change }))).toBeNull();
  }
  expect(readShared("#demo=%xx", "5", "mixed")).toBeNull();
  expect(
    readShared(
      "#demo=" + encodeURIComponent(JSON.stringify(valid)),
      "5",
      "replacement",
    ),
  ).toBeNull();
});

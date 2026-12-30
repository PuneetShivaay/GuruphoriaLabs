import { test, expect } from "vitest";
import { savedExperiment, outcome } from "./experiments";
import { interpret } from "../engine/interpret";
import { effectLessons } from "./effectLessons";
const valid = {
  id: "12820c09-f751-4b2e-bb22-a6184596fb34",
  version: 1,
  scope: "react:5:functional",
  source: "function App() {}",
  calls: 3,
  clicks: 2,
  name: "Counter",
  note: "",
  at: 1,
};
test("stored code and replay metadata are bounded and versioned", () => {
  expect(savedExperiment.parse(valid)).toEqual(valid);
  for (const change of [
    { scope: "react:5:0" },
    { scope: "javascript:1:0" },
    { clicks: 101 },
    { calls: 0 },
    { version: 2 },
    { source: "a".repeat(20001) },
    { name: " " },
    { name: "n".repeat(65) },
    { note: "n".repeat(501) },
    { extra: true },
  ]) {
    expect(savedExperiment.safeParse({ ...valid, ...change }).success).toBe(
      false,
    );
  }
  expect(
    savedExperiment.safeParse({
      ...valid,
      scope: "react:10:0",
      calls: null,
      clicks: 1,
    }).success,
  ).toBe(true);
});
test("comparison includes the virtual title and leaked interval count", () => {
  const run = (index: number) =>
    interpret({
      source: effectLessons[index]!.examples[2].source,
      click: 0,
      unmount: index === 1,
    });
  expect(outcome(run(0), "en")).toContain("Title · Count 0");
  expect(outcome(run(1), "en")).toContain("Active timers · 2");
});

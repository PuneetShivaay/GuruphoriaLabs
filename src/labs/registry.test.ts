import { expect, test } from "vitest";
import {
  javascriptLab,
  labPath,
  liveLabs,
  registerLabs,
  supports,
  upcomingLabs,
} from "./registry";

test("only JavaScript is available for learning", () => {
  expect(liveLabs.map((lab) => lab.id)).toEqual(["javascript"]);
  expect(labPath(javascriptLab)).toBe("/labs/javascript");
  expect(upcomingLabs.map((lab) => lab.id)).toEqual(["react", "ai"]);
  for (const id of ["react", "ai", "unknown", "__proto__"]) {
    expect(supports(id, "learn")).toBe(false);
    expect(supports(id, "progress")).toBe(false);
  }
});

test("JavaScript exposes only its supported learning and execution capabilities", () => {
  for (const capability of [
    "learn",
    "predict",
    "experiment",
    "teacher",
    "playback",
    "progress",
    "sharing",
    "call-stack",
    "event-loop",
  ] as const)
    expect(supports("javascript", capability)).toBe(true);
  for (const capability of [
    "component-tree",
    "state-queue",
    "effects",
  ] as const)
    expect(supports("javascript", capability)).toBe(false);
});

test("duplicate and unsafe route identifiers fail registration", () => {
  for (const id of [
    "javascript",
    "",
    "JavaScript",
    "../react",
    "foo/bar",
    "a?teach",
    "x#share",
  ])
    expect(() =>
      registerLabs([javascriptLab, { ...javascriptLab, id }]),
    ).toThrow(/lab ID/);
});

import { learningModes, playbackSpeeds } from "../learning/options";
import { expect, test } from "vitest";
import {
  backupSchema,
  compatible,
  empty,
  merge,
  reset,
  type Draft,
} from "./model";
import { published } from "../catalogue/catalogue";

const lesson = published[0]!.content.id;
const example = published[0]!.content.examples[0]!.id;
const draft: Draft = {
  lesson,
  example,
  mode: "Experiment",
  source: "console.log(42)",
  step: 2,
  speed: 1,
  engine: 1,
  version: 1,
  result: null,
  at: 123,
};
const saved = { uid: crypto.randomUUID(), name: "Price", draft };
const attempt = {
  uid: crypto.randomUUID(),
  at: 124,
  lesson,
  id: example,
  selection: ["Hello, Asha!"],
  difference: -1,
};
const history = {
  ...empty(),
  drafts: [draft],
  completed: [lesson],
  saves: [saved],
  marks: [{ lesson, example }],
  attempts: [attempt],
};
const file = {
  product: "GuruphoriaLabs",
  format: 1,
  history,
  preferences: { language: "en", theme: "dark" },
};
test("versioned backup validates content, preserves source and rejects fabricated scores", () => {
  expect(backupSchema.parse(JSON.parse(JSON.stringify(file)))).toEqual(file);
  for (const bad of [
    { format: 2 },
    { product: "other" },
    { history: { ...history, attempts: [{ ...attempt, difference: 0 }] } },
    { history: { ...history, marks: [{ lesson, example: "unknown" }] } },
    { history: { ...history, drafts: [{ ...draft, step: -1 }] } },
    {
      history: {
        ...history,
        drafts: [{ ...draft, source: "x".repeat(100001) }],
      },
    },
    { history: { ...history, completed: [lesson, lesson] } },
    { history: { ...history, url: "https://example.com" } },
  ])
    expect(backupSchema.safeParse({ ...file, ...bad }).success).toBe(false);
});
test("merge is idempotent, preserves local drafts and retains separate same-name saves", () => {
  const incoming = {
    ...history,
    drafts: [{ ...draft, source: "other" }],
    saves: [
      { ...saved, name: "renamed" },
      { ...saved, uid: crypto.randomUUID() },
    ],
    completed: [published[1]!.content.id],
  };
  const result = merge(history, incoming);
  expect(result.saves).toHaveLength(2);
  expect(result.saves[0]).toEqual(saved);
  expect(result.drafts).toEqual([draft]);
  expect(result.completed).toHaveLength(2);
  expect(result.attempts).toHaveLength(1);
  expect(merge(result, incoming)).toEqual(result);
});
test("resets preserve named work and pins and restrict changes to the selected lesson", () => {
  expect(reset(history, [])).toEqual(history);
  expect(reset(history, [lesson])).toEqual({
    ...empty(),
    saves: [saved],
    marks: history.marks,
  });
});
test("incompatible playback versions keep code but require a restart", () => {
  expect(compatible(draft)).toBe(true);
  expect(compatible({ ...draft, engine: 2 })).toBe(false);
  expect(compatible({ ...draft, version: 2 })).toBe(false);
});

test("guest backups accept every supported playback speed and mode and reject unknown options", () => {
  function accepts(mode: string, speed: number) {
    return backupSchema.safeParse({
      ...file,
      history: { ...history, drafts: [{ ...draft, mode, speed }] },
    }).success;
  }
  for (const mode of learningModes) {
    for (const speed of playbackSpeeds) expect(accepts(mode, speed)).toBe(true);
  }
  expect(accepts("Learn", 0)).toBe(false);
  expect(accepts("Unrecognized", 1)).toBe(false);
});

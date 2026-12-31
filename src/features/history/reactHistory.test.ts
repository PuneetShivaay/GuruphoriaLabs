import { expect, test } from "vitest";
import {
  blankReact,
  reactSchema,
  mergeReact,
  resetReact,
  type ReactDraft,
} from "./reactHistory";
import { backupSchema, empty } from "./model";
const draft: ReactDraft = {
  id: crypto.randomUUID(),
  at: 5,
  version: 1,
  scope: "react:5:mixed",
  calls: 3,
  clicks: 2,
  mode: "Experiment",
  index: 4,
  source: "local",
  dirty: false,
  speed: 1,
};
const local = {
  ...blankReact,
  drafts: [draft],
  marks: ["5", draft.scope],
  completed: ["5"],
};
test("conflict recovery keeps local drafts, bookmarks and divergent versions on repeated imports", () => {
  const incoming = { ...local, drafts: [{ ...draft, source: "other" }] };
  const merged = reactSchema.parse(mergeReact(local, incoming));
  expect(merged.drafts).toEqual([draft]);
  expect(merged.saves[0]?.source).toBe("other");
  expect(mergeReact(merged, incoming)).toEqual(merged);
  const save = merged.saves[0]!;
  const edited = {
    ...merged,
    saves: [{ ...save, note: "different" }],
    marks: [save.id],
  };
  const both = mergeReact(merged, edited);
  expect(both.saves).toHaveLength(2);
  expect(both.marks).toContain(both.saves[1]!.id);
  expect(mergeReact(both, edited)).toEqual(both);
  expect(resetReact(both)).toEqual({
    ...blankReact,
    saves: both.saves,
    marks: both.marks,
  });
});
test("backup version matches contents and rejects invalid replay and score metadata", () => {
  const file = {
    product: "GuruphoriaLabs",
    format: 2,
    preferences: { language: "en", theme: "light" },
    history: { ...empty(), react: local },
  };
  expect(backupSchema.parse(file)).toEqual(file);
  expect(backupSchema.safeParse({ ...file, format: 1 }).success).toBe(false);
  for (const bad of [
    { marks: [crypto.randomUUID()] },
    { scores: [{ uid: crypto.randomUUID(), at: 1, index: 0, score: 6 }] },
    { drafts: [draft, draft] },
    ...[
      { speed: 9 },
      { version: 2 },
      { clicks: 101 },
      { scope: "react:11:0" },
      { calls: null },
    ].map((change) => ({ drafts: [{ ...draft, ...change }] })),
  ])
    expect(reactSchema.safeParse({ ...local, ...bad }).success).toBe(false);
});

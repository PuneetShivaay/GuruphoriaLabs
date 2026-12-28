import { expect, test } from "vitest";
import { simulate } from "../engine/simulate";
import { basic } from "./basic";
import { explain, nextLine } from "./guide";
test("example IDs are unique and only the introductory example is required", () => {
  expect(new Set(basic.examples.map((e) => e.id)).size).toBe(
    basic.examples.length,
  );
  expect(basic.examples.filter((e) => e.required).map((e) => e.id)).toEqual([
    "greeting",
  ]);
});
test.each(basic.examples)(
  "validates $id against content and bilingual explanations",
  async (example) => {
    const result = await simulate(example.source);
    if (!result.ok) throw new Error(result.error.message);
    const end = result.steps.at(-1);
    expect(end?.output).toEqual(example.expected);
    expect(end?.event.key).toBe(basic.completion);
    expect(nextLine(end)).toBeUndefined();
    for (const lang of ["en", "hi-Latn"] as const) {
      expect(example.name[lang]).toBeTruthy();
      for (const step of result.steps) {
        const [heading, reason] = explain(step, lang);
        expect(heading).toBeTruthy();
        expect(reason).toBeTruthy();
      }
    }
  },
);

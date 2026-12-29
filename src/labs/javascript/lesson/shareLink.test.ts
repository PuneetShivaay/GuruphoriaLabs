import { expect, test } from "vitest";
import { fragment, readShare } from "./shareLink";
import { basic } from "./basic";
import { limits } from "../engine/model";
test("share payloads contain only the selected example and optional source", () => {
  const source = 'console.log("नमस्ते # & %");';
  expect(readShare(fragment("greeting", source), basic)).toEqual({
    choice: 0,
    source,
  });
  expect(readShare(fragment("greeting"), basic)?.source).toBe(
    basic.examples[0]!.source,
  );
  expect(() => fragment("greeting", "x".repeat(limits.source + 1))).toThrow();
});
test("reject corrupt, cross-lesson, oversized and unrecognized data", () => {
  for (const hash of [
    "#share=%ZZ",
    "#share=" + "a".repeat(150001),
    fragment("timer"),
    '#share={"v":2,"example":"greeting"}',
    '#share={"v":1,"example":"greeting","history":{}}',
  ])
    expect(readShare(hash, basic)).toBeUndefined();
});

import { expect, test } from "vitest";
import { lessons } from "../../labs/javascript/lesson/lessons";
import { questionFor } from "../../labs/javascript/lesson/questions";
import { grade, scores } from "./scoring";
const examples = Object.values(lessons).flatMap(
  (lesson) => lesson?.examples ?? [],
);
test("typed lines preserve repetitions and reject blank or oversized answers", () => {
  const q = questionFor(examples.find((e) => e.id === "nested-calls")!);
  expect(grade(q, ["Outer", "Outer", "Back"], true).difference).toBe(1);
  for (const bad of [" ", "x".repeat(257)])
    expect(() => grade(q, ["Outer", bad, "Back"], true)).toThrow();
});
test.each(examples)(
  "$id offers a solvable choice or ordering question",
  (example) => {
    const q = questionFor(example);
    expect(grade(q, q.answer).difference).toBe(-1);
    expect(() => grade(q, [])).toThrow();
    expect(() => grade(q, ["unknown"])).toThrow();
  },
);
test("the same question across two lessons retains its first attempt", () => {
  const [first, second] = examples
    .filter((e) => e.id === "promise-before-timer")
    .map(questionFor);
  const wrong = grade(first!, ["Start", "End", "Timer", "Promise"]);
  expect(wrong.difference).toBe(2);
  expect(() => grade(first!, ["Start", "End", "Timer", "Timer"])).toThrow();
  expect(scores([wrong, grade(second!, second!.answer)])).toEqual({
    correct: 0,
    total: 1,
    retryCorrect: 1,
    retries: 1,
  });
});

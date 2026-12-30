import { test, expect } from "vitest";
import { assessments, scoreModule } from "./assessments";
import { courseLessons } from "./foundations";
import { prediction, evaluatePrediction, batchPrediction } from "./predictions";
import { scores } from "../../../features/prediction/scoring";
import { interpret } from "../engine/interpret";
import { counterSource } from "./batching";
import { screenText } from "./frames";

test("five modules offer 25 bilingual questions and reject incomplete submissions", () => {
  expect(assessments).toHaveLength(5);
  const prompts = new Set<string>();
  assessments.forEach((questions, index) => {
    expect(questions.map((item) => item.kind)).toEqual([
      "Concept",
      "Concept",
      "Predict",
      "Predict",
      "Debug",
    ]);
    const answers = questions.map((item) => item.correct);
    expect(scoreModule(index, answers)).toBe(5);
    expect(
      scoreModule(
        index,
        answers.map((value) => (value + 1) % 3),
      ),
    ).toBe(0);
    expect(() => scoreModule(index, answers.slice(1))).toThrow();
    expect(() => scoreModule(index, [9, ...answers.slice(1)])).toThrow();
    for (const question of questions) {
      prompts.add(question.prompt.en);
      expect(question.prompt["hi-Latn"]).toBeTruthy();
      expect(question.why["hi-Latn"]).toBeTruthy();
      expect(new Set(question.options).size).toBe(3);
    }
  });
  expect(prompts.size).toBe(25);
});

const questions = courseLessons.flatMap((lesson) =>
  lesson.examples.map((example, i) => prediction(lesson.id, i, example)),
);
test("all 30 predictions have unique attempt IDs and support five input formats", () => {
  const attempts = questions.map((item) =>
    evaluatePrediction(item, item.answer),
  );
  for (const strategy of ["replacement", "functional", "mixed"] as const) {
    const result = interpret({ source: counterSource(strategy), click: 0 });
    if (!result.ok) throw Error(result.error.message);
    const output = screenText(result.root);
    attempts.push(batchPrediction(strategy, output, Number(output)));
  }
  expect(new Set(questions.map((item) => item.kind)).size).toBe(5);
  expect(scores(attempts)).toEqual({
    total: 30,
    correct: 30,
    retries: 0,
    retryCorrect: 0,
  });
});
test("multiple selections ignore order, ordering reports the first mismatch and retries retain the initial miss", () => {
  const multi = questions.find((item) => item.kind === "multiple")!;
  expect(
    evaluatePrediction(multi, [...multi.answer].reverse()).difference,
  ).toBe(-1);
  const order = questions.find((item) => item.kind === "order")!;
  const first = evaluatePrediction(order, ["App", "Commit", "Welcome"]);
  expect(first.difference).toBe(1);
  expect(scores([first, evaluatePrediction(order, order.answer)])).toEqual({
    correct: 0,
    retries: 1,
    retryCorrect: 1,
    total: 1,
  });
  const typed = questions.find((item) => item.kind === "typed")!;
  expect(() => evaluatePrediction(typed, [" "])).toThrow();
  expect(evaluatePrediction(typed, ["4"]).difference).toBe(-1);
});

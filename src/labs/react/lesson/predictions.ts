import { grade, type Question } from "../../../features/prediction/scoring";
import { pair, type Example } from "./examples";
type Prediction = Question & {
  kind: "single" | "multiple" | "order" | "typed" | "boolean";
  prompt?: ReturnType<typeof pair>;
};
export function prediction(
  lesson: string,
  variant: number,
  example: Example,
): Prediction {
  const id =
    "react-" + lesson + "-" + ["guided", "practice", "mistake"][variant];
  const base = { id, why: example.why };
  switch (id) {
    case "react-1-practice":
      return {
        ...base,
        kind: "order",
        options: ["Commit", "App", "Welcome"],
        answer: ["App", "Welcome", "Commit"],
        prompt: pair(
          "Choose the steps in execution order.",
          "Steps ko chalne ke kram mein chuno.",
        ),
      };
    case "react-3-practice":
      return {
        ...base,
        kind: "typed",
        options: [],
        answer: ["4"],
        prompt: pair(
          "Type the state count after two clicks.",
          "Do clicks ke baad state count likho.",
        ),
      };
    case "react-4-practice":
      return {
        ...base,
        kind: "multiple",
        options: ["Likes 4", "Likes 6", "Before 4", "Before 6"],
        answer: ["Likes 6", "Before 4"],
        prompt: pair(
          "Choose both readings after one click.",
          "Ek click ke baad dono readings chuno.",
        ),
      };
    case "react-7-practice":
      return {
        ...base,
        kind: "boolean",
        options: ["True", "False"],
        answer: ["True"],
        prompt: pair(
          "Score renders again even though its value stays 8. True or false?",
          "Value 8 rehne par bhi Score phir render hota hai. Sahi ya galat?",
        ),
      };
    default:
      return {
        ...base,
        kind: "single",
        answer: [example.expected],
        options: example.choices,
      };
  }
}
export function evaluatePrediction(item: Prediction, selection: string[]) {
  const submitted =
    item.kind === "multiple"
      ? [...selection].sort(
          (a, b) => item.options.indexOf(a) - item.options.indexOf(b),
        )
      : selection;
  return grade(item, submitted, item.kind === "typed");
}
export function batchPrediction(
  strategy: string,
  expected: string,
  choice: number,
) {
  return grade(
    {
      id: "react-5-" + strategy,
      answer: [expected],
      options: ["0", "1", "2", "3"],
      why: pair("Follow the queue.", "Queue dekho."),
    },
    [String(choice)],
  );
}

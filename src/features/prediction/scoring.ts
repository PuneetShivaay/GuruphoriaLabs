import type { Language } from "../../content";
export type Question = {
  id: string;
  answer: string[];
  options: string[];
  why: Record<Language, string>;
};
export type Attempt = {
  typed?: boolean | undefined;
  id: string;
  selection: string[];
  difference: number;
};
export function grade(
  question: Question,
  selection: string[],
  typed = false,
): Attempt {
  const { answer, options, id } = question;
  if (
    selection.length !== answer.length ||
    (typed
      ? selection.some(
          (value) =>
            typeof value !== "string" || !value.trim() || value.length > 256,
        )
      : new Set(selection).size !== selection.length ||
        selection.some((value) => !options.includes(value)))
  )
    throw new Error("Incomplete or invalid selection");
  return {
    ...(typed ? { typed } : {}),
    id,
    selection: [...selection],
    difference: answer.findIndex((value, index) => value !== selection[index]),
  };
}
export function scores(attempts: Attempt[]) {
  const seen = new Set<string>();
  let correct = 0,
    retryCorrect = 0;
  for (const { id, difference } of attempts) {
    if (seen.has(id)) {
      if (difference === -1) retryCorrect++;
    } else {
      seen.add(id);
      if (difference === -1) correct++;
    }
  }
  return {
    correct,
    total: seen.size,
    retryCorrect,
    retries: attempts.length - seen.size,
  };
}

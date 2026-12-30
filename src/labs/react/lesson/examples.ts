import type { Language } from "../../../content";

type Copy = Record<Language, string>;
export function pair(en: string, hi: string): Copy {
  return { en, "hi-Latn": hi };
}
export type Example = {
  source: string;
  expected: string;
  choices: string[];
  why: Copy;
};
export function example(
  source: string,
  expected: string,
  choices: string[],
  why: Copy,
): Example {
  return { source, expected, choices, why };
}
export type Foundation = {
  id: string;
  title: string;
  group: string;
  url: string;
  minutes: number;
  goal: Copy;
  teacher: Copy;
  interview: Copy;
  answer: Copy;
  fix: Copy;
  examples: [Example, Example, Example];
  clicks: number;
  model?: "cart" | "renders" | "temperature" | "title" | "timer";
};

import type { Language } from "../../content";

export const learningModes = ["Learn", "Predict", "Experiment"] as const;
export type LearningMode = (typeof learningModes)[number];
export const playbackSpeeds = [0.25, 0.5, 1, 1.5, 2] as const;
export type LocalizedText = Readonly<Record<Language, string>>;
export type ExampleOption = {
  id: string;
  name: LocalizedText;
  required: boolean;
};
export type LessonOption = {
  key: string;
  name: string;
  title: LocalizedText;
  url: string;
  content: { examples: readonly ExampleOption[] };
};

export function exampleIndex(
  examples: readonly ExampleOption[],
  id: string | null | undefined,
) {
  const index = examples.findIndex((example) => example.id === id);
  return index < 0 ? 0 : index;
}

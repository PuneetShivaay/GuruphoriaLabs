import { ChevronRight } from "lucide-react";
import { Link } from "react-router";
import type { Language } from "../../content";
import {
  learningModes,
  type LearningMode,
  type ExampleOption,
  type LessonOption,
} from "./options";
import { learningLabels } from "./labels";

export function LessonTrail({
  labName,
  labUrl,
  topic,
}: {
  labName: string;
  labUrl: string;
  topic: { slug: string; name: string };
}) {
  return (
    <div className="trail">
      <Link to={labUrl}>{labName}</Link>
      <ChevronRight size={14} />
      <Link to={labUrl + "/" + topic.slug}>{topic.name}</Link>
    </div>
  );
}

export function ModeSelector({
  mode,
  original,
  onChange,
  language,
  modes = learningModes,
}: {
  mode: LearningMode;
  original: boolean;
  onChange: (mode: LearningMode) => void;
  language: Language;
  modes?: readonly LearningMode[];
}) {
  return (
    <div
      className="modes"
      role="group"
      aria-label={learningLabels[language].mode}
    >
      {modes.map((name) => (
        <button
          key={name}
          aria-pressed={mode === name}
          disabled={!original && name !== "Experiment"}
          onClick={() => {
            if (mode !== name) onChange(name);
          }}
        >
          {name}
        </button>
      ))}
    </div>
  );
}

export function ExampleSelector({
  examples,
  choice,
  language,
  onSelect,
}: {
  examples: readonly ExampleOption[];
  choice: number;
  language: Language;
  onSelect: (choice: number) => void;
}) {
  const labels = learningLabels[language];
  return (
    <select
      value={choice}
      aria-label={labels.example}
      onChange={(event) => onSelect(Number(event.target.value))}
    >
      {examples.map((example, index) => (
        <option key={example.id} value={index}>
          {example.required ? labels.required : labels.optional} ·{" "}
          {example.name[language]}
        </option>
      ))}
    </select>
  );
}

export function LessonSelector({
  lessons,
  current,
  language,
  onSelect,
}: {
  lessons: readonly LessonOption[];
  current: string;
  language: Language;
  onSelect: (key: string) => void;
}) {
  return (
    <select
      aria-label={learningLabels[language].classTopic}
      value={current}
      onChange={(event) => onSelect(event.target.value)}
    >
      {lessons.map((lesson) => (
        <option key={lesson.key} value={lesson.key}>
          {lesson.name} · {lesson.title[language]}
        </option>
      ))}
    </select>
  );
}

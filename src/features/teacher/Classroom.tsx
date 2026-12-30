import { useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router";
import type { Language } from "../../content";
import { Predictions } from "../prediction/Prediction";
import { exampleIndex, type LessonOption } from "../learning/options";

export type ClassSession = {
  choice: number;
  url: string;
  scale: number;
  setScale: (value: number) => void;
  setLanguage: (value: Language) => void;
  select: (key: string) => void;
  exit: () => void;
};

// Keep the learner mounted during teaching. Direct classroom URLs must never
// initialize a learner workspace until the teacher explicitly exits.
export function Classroom<Lesson extends LessonOption>({
  lessons,
  initial,
  language,
  learner,
  teacher,
}: {
  lessons: readonly Lesson[];
  initial: Lesson;
  language: Language;
  learner: (inactive: boolean, enter: () => void) => ReactNode;
  teacher: (
    lesson: Lesson,
    language: Language,
    session: ClassSession,
  ) => ReactNode;
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const direct = params.has("teach");
  const requestedLanguage = params.get("lang");
  const [teaching, setTeaching] = useState(direct);
  const [selectedKey, setSelectedKey] = useState(initial.key);
  const [classLanguage, setLanguage] = useState<Language>(
    direct && (requestedLanguage === "en" || requestedLanguage === "hi-Latn")
      ? requestedLanguage
      : language,
  );
  const [scale, setScale] = useState(100);
  const lesson = lessons.find((item) => item.key === selectedKey) ?? initial;
  const choice =
    lesson.key === initial.key
      ? exampleIndex(lesson.content.examples, params.get("teach"))
      : 0;
  function enter() {
    setLanguage(language);
    setSelectedKey(initial.key);
    setTeaching(true);
  }
  function exit() {
    setTeaching(false);
    if (direct) void navigate(location.pathname, { replace: true });
  }
  return (
    <>
      {(!direct || !teaching) && (
        <div hidden={teaching}>{learner(teaching, enter)}</div>
      )}
      {teaching && (
        <Predictions>
          <div className="teacher-stage" lang={classLanguage}>
            {teacher(lesson, classLanguage, {
              choice,
              url: lesson.url,
              scale,
              setScale,
              setLanguage,
              select: setSelectedKey,
              exit,
            })}
          </div>
        </Predictions>
      )}
    </>
  );
}

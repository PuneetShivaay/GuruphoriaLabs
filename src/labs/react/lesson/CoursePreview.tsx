import { advancedLessons } from "./advancedLessons";
import { useState } from "react";
import { Navigate, useLocation } from "react-router";
import type { Language } from "../../../content";
import BatchingLesson from "./BatchingLesson";
import { previewPath } from "./batching";
import { foundations } from "./foundations";
import { FoundationLesson } from "./FoundationLesson";

export default function CoursePreview({ language }: { language: Language }) {
  const { pathname } = useLocation();
  const [completed, setCompleted] = useState<string[]>([]);
  const lesson = [...foundations, ...advancedLessons].find(
    (item) => item.url === pathname,
  );
  const id = lesson?.id ?? "5";
  const progress = {
    language,
    completed,
    finish: () =>
      setCompleted((previous) =>
        previous.includes(id) ? previous : [...previous, id],
      ),
  };
  if (pathname === previewPath) return <BatchingLesson {...progress} />;
  return lesson ? (
    <FoundationLesson key={id} {...progress} lesson={lesson} />
  ) : (
    <Navigate replace to="/labs" />
  );
}

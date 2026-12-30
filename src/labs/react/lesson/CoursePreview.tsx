import { ReviewContext, useReviewState } from "./review";
import { useState } from "react";
import { Navigate, useLocation } from "react-router";
import type { Language } from "../../../content";
import BatchingLesson from "./BatchingLesson";
import { previewPath } from "./batching";
import { courseLessons } from "./foundations";
import { FoundationLesson } from "./FoundationLesson";

export default function CoursePreview({ language }: { language: Language }) {
  const review = useReviewState();
  const { pathname } = useLocation();
  const [completed, setCompleted] = useState<string[]>([]);
  const lesson = courseLessons.find((item) => item.url === pathname);
  const id = lesson?.id ?? "5";
  const progress = {
    language,
    completed,
    finish: () =>
      setCompleted((previous) =>
        previous.includes(id) ? previous : [...previous, id],
      ),
  };
  return (
    <ReviewContext.Provider value={review}>
      {pathname === previewPath ? (
        <BatchingLesson {...progress} />
      ) : lesson ? (
        <FoundationLesson key={id} {...progress} lesson={lesson} />
      ) : (
        <Navigate replace to="/labs" />
      )}
    </ReviewContext.Provider>
  );
}

import { PracticePreview } from "./Practice";
import { useReactHistory, changeReact } from "../../../features/history/store";
import { Classroom } from "../../../features/teacher/Classroom";
import { ClassEntry } from "./classEntry";
import { classLessons, readShared } from "./classMaterials";
import { ReactClassroom } from "./ReactClassroom";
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
  const { pathname, search, hash } = useLocation();
  const [variant, setVariant] = useState(0);
  const { completed } = useReactHistory();
  const lesson = courseLessons.find((item) => item.url === pathname);
  const id = lesson?.id ?? "5";
  const progress = {
    language,
    completed,
    finish: () =>
      changeReact((h) => ({
        ...h,
        completed: [...new Set([...h.completed, id])],
      })),
  };
  const initial = classLessons.find((item) => item.url === pathname);
  if (!initial) return <Navigate replace to="/labs" />;
  if (hash.startsWith("#practice"))
    return (
      <PracticePreview
        key={pathname + hash}
        lesson={initial}
        language={language}
      />
    );
  const params = new URLSearchParams(search);
  const direct = params.get("teach");
  const shared = direct && hash ? readShared(hash, id, direct) : null;
  if (
    (direct !== null &&
      !initial.content.examples.some((item) => item.id === direct)) ||
    (hash.startsWith("#demo=") && !shared)
  )
    return (
      <section role="alert">
        <p>
          {language === "en"
            ? "Invalid classroom example."
            : "Classroom example galat hai."}
        </p>
        <a href={pathname}>React Lab</a>
      </section>
    );
  return (
    <Classroom
      key={pathname + search + hash}
      lessons={classLessons}
      initial={initial}
      language={language}
      teacher={(selected, lang, session) => (
        <ReactClassroom
          language={lang}
          initial={selected}
          choice={direct ? session.choice : variant}
          shared={shared}
          session={session}
        />
      )}
      learner={(inactive, enter) => (
        <ClassEntry.Provider
          value={{
            inactive,
            enter: (choice) => {
              setVariant(choice);
              enter();
            },
          }}
        >
          <ReviewContext.Provider value={review}>
            {pathname === previewPath ? (
              <BatchingLesson {...progress} />
            ) : lesson ? (
              <FoundationLesson key={id} {...progress} lesson={lesson} />
            ) : (
              <Navigate replace to="/labs" />
            )}
          </ReviewContext.Provider>
        </ClassEntry.Provider>
      )}
    />
  );
}

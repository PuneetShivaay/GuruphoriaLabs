import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import {
  changeReact,
  toggleMark,
  useGuest,
  useReactHistory,
} from "../../../features/history/store";
import {
  draftKey,
  type ReactDraft,
} from "../../../features/history/reactHistory";
import type { Language } from "../../../content";
import { SharePractice } from "./Practice";

export function useStartingPoint(lesson: string) {
  const { search } = useLocation();
  const { drafts, saves } = useReactHistory();
  const [start] = useState(() => {
    const params = new URLSearchParams(search);
    const draft = drafts.find((d) => d.id === params.get("resume"));
    const saved = saves.find((s) => s.id === params.get("saved"));
    const item =
      draft ??
      (saved && {
        ...saved,
        mode: "Experiment" as const,
        index: 0,
        speed: 1,
        dirty: false,
      });
    const scope = item?.scope ?? params.get("example");
    if (scope?.split(":")[1] !== lesson) return;
    const variant = scope.split(":")[2];
    return { item, variant, mode: item?.mode ?? "Learn" };
  });
  return start;
}
type Current = Omit<ReactDraft, "version" | "at" | "id">;
export function LearnerTools({
  current,
  language,
  inactive,
}: {
  current: Current;
  language: Language;
  inactive: boolean;
}) {
  const { marks, drafts } = useReactHistory();
  const { temporary, pending, full } = useGuest();
  const { pathname } = useLocation();
  const en = language === "en";
  const { scope, mode } = current;
  const lesson = scope.split(":")[1]!;
  const key = draftKey(current);
  const signature = JSON.stringify(current);
  const previous = useRef(signature);
  const draft = drafts.find((d) => draftKey(d) === key);
  useEffect(() => {
    if (inactive || signature === previous.current) return;
    previous.current = signature;
    const next: ReactDraft = {
      ...current,
      id: draft?.id ?? crypto.randomUUID(),
      at: Date.now(),
      version: 1,
    };
    changeReact((h) => ({
      ...h,
      drafts: [next, ...h.drafts.filter((d) => draftKey(d) !== key)],
    }));
  }, [signature, inactive, current, key, draft?.id]);
  const mark = (id: string, text: string) => (
    <button
      type="button"
      aria-pressed={marks.includes(id)}
      onClick={() => toggleMark(id)}
    >
      {marks.includes(id) ? "★" : "☆"} {text}
    </button>
  );
  return (
    <div className="learner-tools react-tools">
      {mark(lesson, en ? "Bookmark lesson" : "Lesson bookmark karo")}
      {mark(scope, en ? "Bookmark example" : "Example bookmark karo")}
      <Link to="/progress">{en ? "My progress" : "Meri progress"}</Link>
      {draft &&
        (draft.index !== current.index ||
          draft.source !== current.source ||
          draft.clicks !== current.clicks ||
          draft.speed !== current.speed) && (
          <Link to={pathname + "?resume=" + draft.id}>
            {en ? "Resume draft" : "Draft kholo"}
          </Link>
        )}
      <small aria-live="polite">
        {temporary || full || current.source.length > 20000
          ? en
            ? "Session only · Export your work"
            : "Sirf session · Export karo"
          : pending
            ? en
              ? "Saving…"
              : "Save ho raha hai…"
            : draft
              ? en
                ? "Saved on this browser"
                : "Browser mein save hua"
              : en
                ? "Local autosave"
                : "Local save"}
      </small>
      {mode === "Experiment" && (
        <SharePractice current={current} language={language} />
      )}
    </div>
  );
}

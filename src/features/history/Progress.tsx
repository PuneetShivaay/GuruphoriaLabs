import { useState } from "react";
import { useNavigate } from "react-router";
import { Bookmark, BookmarkCheck, Save, ChevronRight } from "lucide-react";
import { type Language } from "../../content";
import { useGuest, changeGuest, storeDraft } from "./store";
import {
  keyOf,
  engineVersion,
  lessonVersion,
  exampleFor,
  topicFor,
  type Mark,
  type Draft,
  type Saved,
} from "./model";

import "./history.css";

type Local = { language: Language };
export function title(mark: Mark, language: Language) {
  const topic = topicFor(mark.lesson)!;
  return mark.example
    ? topic.name + " · " + exampleFor(mark.lesson, mark.example)!.name[language]
    : topic.title[language];
}
export function Open({
  mark,
  language,
  saved,
  label,
}: { mark: Mark; saved?: Draft; label?: string } & Local) {
  const { history } = useGuest();
  const navigate = useNavigate();
  const topic = topicFor(mark.lesson)!;
  const en = language === "en";
  function open() {
    const current = history.drafts.find((d) => keyOf(d) === keyOf(mark));
    if (
      saved &&
      current &&
      current.source !== saved.source &&
      !confirm(
        en
          ? "Open this save and replace the automatic draft for this example?"
          : "Is example ka draft badal kar save kholein?",
      )
    )
      return;
    if (saved || current)
      storeDraft({ ...(saved ?? current)!, at: Date.now() });
    else if (mark.example)
      storeDraft({
        lesson: mark.lesson,
        example: mark.example,
        source: exampleFor(mark.lesson, mark.example)!.source,
        at: Date.now(),
        step: 0,
        speed: 1,
        mode: "Learn",
        engine: engineVersion,
        version: lessonVersion,
        result: null,
      });
    navigate(topic.url);
  }
  return (
    <button className="history-link" onClick={open}>
      {label ?? title(mark, language)}
      <ChevronRight size={16} />
    </button>
  );
}
export function Pin({
  mark,
  language,
  short = false,
}: { mark: Mark; short?: boolean } & Local) {
  const { history } = useGuest();
  const active = history.marks.some((m) => keyOf(m) === keyOf(mark));
  const en = language === "en";
  const kind = mark.example ? "example" : "lesson";
  const label = en
    ? (active ? "Unbookmark " : "Bookmark ") + kind
    : kind + (active ? " ka bookmark hatao" : " bookmark karo");
  return (
    <button
      aria-label={label}
      aria-pressed={active}
      title={label}
      onClick={() =>
        changeGuest((h) => ({
          ...h,
          marks: active
            ? h.marks.filter((m) => keyOf(m) !== keyOf(mark))
            : [mark, ...h.marks],
        }))
      }
    >
      {active ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
      {!short && label}
    </button>
  );
}
export function SaveForm({
  language,
  saved,
  draft,
  close,
}: Local & { saved?: Saved; draft: Draft; close: (saved: boolean) => void }) {
  const [name, setName] = useState(saved?.name ?? "");
  const en = language === "en";
  return (
    <form
      className="save-form"
      onSubmit={(event) => {
        event.preventDefault();
        if (!name.trim()) return;
        const item = {
          uid: saved?.uid ?? crypto.randomUUID(),
          name: name.trim(),
          draft,
        };
        const applied = changeGuest((h) => ({
          ...h,
          saves: saved
            ? h.saves.map((s) => (s.uid === saved.uid ? item : s))
            : [item, ...h.saves],
        }));
        if (applied) close(true);
      }}
    >
      <input
        aria-label={en ? "Experiment name" : "Experiment ka naam"}
        placeholder={en ? "Experiment name" : "Experiment ka naam"}
        autoFocus
        maxLength={80}
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <button disabled={!name.trim()}>{en ? "Save" : "Save karo"}</button>
      <button type="button" onClick={() => close(false)}>
        {en ? "Cancel" : "Cancel karo"}
      </button>
    </form>
  );
}
export function LessonActions({
  lesson,
  example,
  language,
  busy,
  stale,
}: Local & { lesson: string; example: string; busy: boolean; stale: boolean }) {
  const { history, temporary, pending, full } = useGuest();
  const [naming, setNaming] = useState(false);
  const [saved, setSaved] = useState(false);
  const draft = history.drafts.find(
    (d) => d.lesson === lesson && d.example === example,
  );
  const en = language === "en";
  return (
    <div className="learner-tools">
      <Pin mark={{ lesson, example: null }} language={language} />
      <Pin mark={{ lesson, example }} language={language} />
      <button
        disabled={busy || !draft || stale || full}
        onClick={() => {
          setSaved(false);
          setNaming(true);
        }}
      >
        <Save size={16} />
        {en ? "Save experiment" : "Experiment save karo"}
      </button>
      <small>
        {full
          ? en
            ? "Not saved"
            : "Save nahi hua"
          : stale
            ? en
              ? "Restart required"
              : "Restart karo"
            : temporary
              ? en
                ? "Session only"
                : "Sirf is session mein"
              : pending || busy
                ? en
                  ? "Saving…"
                  : "Save ho raha hai…"
                : saved
                  ? en
                    ? "Experiment saved"
                    : "Experiment save hua"
                  : en
                    ? "Draft saved locally"
                    : "Draft yahin save hua"}
      </small>
      {naming && draft && (
        <SaveForm
          language={language}
          draft={draft}
          close={(ok) => {
            setNaming(false);
            setSaved(ok);
          }}
        />
      )}
    </div>
  );
}
export function Recent({ language }: Local) {
  const { history: h } = useGuest();
  const en = language === "en";
  if (!h.drafts.length && !h.marks.length) return null;
  return (
    <div className="history-grid guest">
      {(
        [
          [
            en ? "Recent lessons" : "Haal ke lessons",
            h.drafts.filter(
              (d, i) => h.drafts.findIndex((x) => x.lesson === d.lesson) === i,
            ),
          ],
          ["Bookmarks", h.marks],
        ] satisfies [string, Mark[]][]
      ).map(([heading, marks]) => {
        return (
          <section className="panel" key={String(heading)}>
            <h3>{String(heading)}</h3>
            {marks.slice(0, 3).map((m) => (
              <Open key={keyOf(m)} mark={m} language={language} />
            ))}
            {!marks.length && (
              <p>
                {en
                  ? "Bookmark a lesson or example to find it here."
                  : "Lesson ya example bookmark karo."}
              </p>
            )}
          </section>
        );
      })}
    </div>
  );
}

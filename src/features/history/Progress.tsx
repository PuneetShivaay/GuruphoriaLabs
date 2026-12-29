import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Bookmark, BookmarkCheck, Save, ChevronRight } from "lucide-react";
import { copy, type Language } from "../../content";
import { published } from "../catalogue/catalogue";
import { Score } from "../prediction/Prediction";
import { useGuest, changeGuest, storeDraft } from "./store";
import {
  keyOf,
  engineVersion,
  lessonVersion,
  exampleFor,
  topicFor,
  reset,
  type Mark,
  type Draft,
  type Saved,
  type Backup,
} from "./model";
import { BackupTools } from "./BackupTools";
import "./history.css";

type Local = { language: Language };
function title(mark: Mark, language: Language) {
  const topic = topicFor(mark.lesson)!;
  return mark.example
    ? topic.name + " · " + exampleFor(mark.lesson, mark.example)!.name[language]
    : topic.title[language];
}
function Open({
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
function Pin({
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
function SaveForm({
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
type Props = {
  prefs: Backup["preferences"];
  update: (prefs: Backup["preferences"], clear?: boolean) => void;
};
export function Progress({ prefs, update }: Props) {
  const { settled: h, pending } = useGuest();
  const [editing, setEditing] = useState("");
  const language = prefs.language,
    en = language === "en",
    t = copy[language];
  function clear(ids: string[]) {
    if (
      confirm(
        en
          ? "Reset completion, attempts and drafts for this selection? Bookmarks and named saves will stay."
          : "Completion, attempts aur drafts hata dein? Bookmarks aur saves rahenge.",
      )
    )
      changeGuest((old) => reset(old, ids));
  }
  return (
    <div className="guest progress-page" aria-busy={pending}>
      <div>
        <p className="label">
          {en ? "Guest · This browser" : "Guest · Isi browser mein"}
        </p>
        <h1>{t.progress}</h1>
        <p>{t.local}</p>
      </div>
      <section className="panel">
        <div className="history-row">
          <h2>JavaScript Lab</h2>
          <strong>
            {h.completed.length} / {published.length} ·{" "}
            {Math.round((100 * h.completed.length) / published.length)}%
          </strong>
        </div>
        <progress
          value={h.completed.length}
          max={published.length}
          aria-label="JavaScript Lab"
        />
        {!h.completed.length && <p>{t.empty}</p>}
        <Score language={language} />
        {published.map((topic) => {
          const id = topic.content.id;
          const attempts = h.attempts.filter((a) => a.lesson === id);
          const drafts = h.drafts.filter((d) => d.lesson === id);
          const done = h.completed.includes(id);
          return (
            <div className="module" key={id}>
              <div className="history-row">
                <div>
                  <small>{topic.name}</small>
                  <br />
                  <Link to={topic.url}>
                    {topic.title[language]}
                    {done && (en ? " completed" : " poora hua")}
                  </Link>
                </div>
                <button
                  disabled={!done && !drafts.length && !attempts.length}
                  onClick={() => clear([id])}
                >
                  {en ? "Reset lesson" : "Lesson reset karo"}
                </button>
              </div>
              {drafts.map((d) => (
                <div className="history-row" key={d.example}>
                  <Open
                    mark={d}
                    language={language}
                    label={exampleFor(id, d.example)!.name[language]}
                  />
                  <small>
                    {d.mode} · Step {d.step + 1} ·{" "}
                    {new Date(d.at).toLocaleString()}
                  </small>
                </div>
              ))}
              {!!attempts.length && (
                <details>
                  <summary>
                    {en ? "Predictions" : "Andaaze"} · {attempts.length}
                  </summary>
                  {attempts.map((a) => (
                    <p key={a.uid}>
                      {exampleFor(id, a.id)!.name[language]} ·{" "}
                      {a.selection.join(" → ")} ·{" "}
                      {a.difference < 0
                        ? en
                          ? "Correct"
                          : "Sahi"
                        : (en ? "First difference at " : "Pehla farq ") +
                          (a.difference + 1)}
                    </p>
                  ))}
                </details>
              )}
            </div>
          );
        })}
        <button onClick={() => clear(published.map((t) => t.content.id))}>
          {en ? "Reset JavaScript Lab" : "JavaScript Lab reset karo"}
        </button>
      </section>
      <div className="history-grid">
        <section className="panel">
          <h2>Bookmarks</h2>
          {!h.marks.length && (
            <p>
              {en
                ? "Bookmark lessons and examples inside the lab."
                : "Lab mein lessons aur examples bookmark karo."}
            </p>
          )}
          {h.marks.map((m) => (
            <div key={keyOf(m)} className="history-row">
              <Open mark={m} language={language} />
              <Pin mark={m} language={language} short />
            </div>
          ))}
        </section>
        <section className="panel">
          <h2>{en ? "Saved experiments" : "Save kiye hue experiments"}</h2>
          {!h.saves.length && (
            <p>
              {en
                ? "Save an experiment by name to keep a separate copy."
                : "Alag copy ke liye naam dekar save karo."}
            </p>
          )}
          {h.saves.map((s) => (
            <div className="module" key={s.uid}>
              <small>{title(s.draft, language)}</small>
              <Open
                mark={s.draft}
                language={language}
                saved={s.draft}
                label={s.name}
              />
              {editing === s.uid ? (
                <SaveForm
                  language={language}
                  saved={s}
                  draft={s.draft}
                  close={() => setEditing("")}
                />
              ) : (
                <div className="save-form">
                  <button onClick={() => setEditing(s.uid)}>
                    {en ? "Rename" : "Naam badlo"}
                  </button>
                  <button
                    onClick={() => {
                      if (
                        confirm((en ? "Delete " : "Hata dein ") + s.name + "?")
                      )
                        changeGuest((h) => ({
                          ...h,
                          saves: h.saves.filter((x) => x.uid !== s.uid),
                        }));
                    }}
                  >
                    {en ? "Delete" : "Hatao"}
                  </button>
                </div>
              )}
            </div>
          ))}
        </section>
      </div>
      <BackupTools
        prefs={prefs}
        update={update}
        resetAll={() => clear(published.map((t) => t.content.id))}
      />
    </div>
  );
}

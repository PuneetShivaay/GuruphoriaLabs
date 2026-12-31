import { lazy, Suspense } from "react";
import { resetReact } from "./reactHistory";
import { useState } from "react";
import { Link } from "react-router";
import { copy } from "../../content";
import { published } from "../catalogue/catalogue";
import { Score } from "../prediction/Prediction";
import { useGuest, changeGuest } from "./store";
import { keyOf, exampleFor, reset, type Backup } from "./model";
import { BackupTools } from "./BackupTools";
import { Pin, Open, SaveForm, title } from "./Progress";
const ReactProgress = import.meta.env.DEV
  ? lazy(() => import("../../labs/react/lesson/ReactProgress"))
  : null;
type Props = {
  prefs: Backup["preferences"];
  update: (prefs: Backup["preferences"], clear?: boolean) => void;
};
export default function Progress({ prefs, update }: Props) {
  const { settled: h, pending } = useGuest();
  const [editing, setEditing] = useState("");
  const language = prefs.language,
    en = language === "en",
    t = copy[language];
  function clear(ids: string[], all = false) {
    if (
      confirm(
        en
          ? "Reset completion, attempts and drafts for this selection? Bookmarks and named saves will stay."
          : "Completion, attempts aur drafts hata dein? Bookmarks aur saves rahenge.",
      )
    )
      changeGuest((old) => ({
        ...reset(old, ids),
        ...(all && old.react ? { react: resetReact(old.react) } : {}),
      }));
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
      {ReactProgress && (
        <Suspense>
          <ReactProgress language={language} />
        </Suspense>
      )}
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
        resetAll={() =>
          clear(
            published.map((t) => t.content.id),
            true,
          )
        }
      />
    </div>
  );
}

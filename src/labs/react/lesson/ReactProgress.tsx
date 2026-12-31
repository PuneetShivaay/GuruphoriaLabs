import { Link } from "react-router";
import type { Language } from "../../../content";
import { published } from "../../../features/catalogue/catalogue";
import { Open } from "../../../features/history/Progress";
import { blankReact, resetReact } from "../../../features/history/reactHistory";
import {
  changeReact,
  toggleMark,
  useGuest,
} from "../../../features/history/store";
import { outline, reactJourney } from "../catalogue";
export default function ReactProgress({ language }: { language: Language }) {
  const { settled: history } = useGuest();
  const h = history.react ?? blankReact;
  const en = language === "en";
  const lessonFor = (scope: string) =>
    outline.find((l) => l.id === (scope.split(":")[1] ?? scope))!;
  function title(scope: string) {
    const lesson = lessonFor(scope);
    const variant = scope.split(":")[2];
    const example =
      lesson.id === "5"
        ? variant
        : (en
            ? ["Guided", "Practice", "Mistake"]
            : ["Guide", "Practice", "Galti"])[Number(variant)];
    return lesson.title + (example ? " · " + example : "");
  }
  const drafts = [...h.drafts].sort((a, b) => b.at - a.at);
  const latest = reactJourney(h).draft;
  const js = history.drafts
    .filter((d) => !history.completed.includes(d.lesson))
    .sort((a, b) => b.at - a.at)[0];
  const next =
    outline.find((l) => !h.completed.includes(l.id)) ??
    published.find((t) => !history.completed.includes(t.content.id));
  const resume = en ? "Continue learning" : "Aage seekho";
  const draftUrl = (d: (typeof drafts)[number]) =>
    lessonFor(d.scope).url + "?resume=" + d.id;
  return (
    <section className="panel">
      <div className="history-row">
        <strong>
          {en ? "Both labs" : "Dono labs"} ·{" "}
          {history.completed.length + h.completed.length} /{" "}
          {published.length + outline.length}
        </strong>
        {js && (!latest || js.at > latest.at) ? (
          <Open
            mark={js}
            label={resume + " · JavaScript"}
            language={language}
          />
        ) : latest ? (
          <Link to={draftUrl(latest)}>
            {resume} · {title(latest.scope)}
          </Link>
        ) : (
          next && <Link to={next.url}>{resume}</Link>
        )}
      </div>
      <div className="history-row">
        <h2>React Lab</h2>
        <strong>
          {h.completed.length} / {outline.length}
        </strong>
      </div>
      <progress
        aria-label="React Lab"
        value={h.completed.length}
        max={outline.length}
      />
      <p>
        {h.attempts.filter((a) => a.difference === -1).length} /{" "}
        {h.attempts.length} {en ? "correct predictions" : "sahi predictions"} ·{" "}
        {h.scores.length} {en ? "quizzes" : "quiz"}
      </p>
      {outline.map((l) => (
        <div key={l.id} className="module">
          <Link to={l.url}>
            {l.id}. {l.title}
            {h.completed.includes(l.id) ? " ✓" : ""}
          </Link>
          {drafts
            .filter((d) => lessonFor(d.scope) === l)
            .map((d) => (
              <div className="history-row" key={d.id}>
                <Link to={draftUrl(d)}>
                  {en ? "Resume" : "Kholo"} · {d.mode} · {title(d.scope)}
                </Link>
                <small>
                  {en ? "Step" : "Kadam"} {d.index + 1} · {d.speed}×
                </small>
              </div>
            ))}
        </div>
      ))}
      <h3>{en ? "Bookmarks and saved experiments" : "Bookmarks aur saves"}</h3>
      {[...new Set([...h.marks, ...h.saves.map((s) => s.id)])].map((key) => {
        const save = h.saves.find((s) => s.id === key);

        const scope = save?.scope ?? key;
        return (
          <div key={key} className="history-row">
            <Link
              to={
                lessonFor(scope).url +
                (save ? "?saved=" + key : "?example=" + scope)
              }
            >
              {save && save.name + " · "}
              {title(scope)}
            </Link>
            <button
              aria-pressed={h.marks.includes(key)}
              onClick={() => toggleMark(key)}
            >
              {h.marks.includes(key) ? "★" : "☆"} Bookmark
            </button>
          </div>
        );
      })}
      <button
        onClick={() => {
          if (
            confirm(
              en
                ? "Reset React progress and drafts? Bookmarks and saves will stay."
                : "React progress aur drafts hata dein? Saves aur bookmarks rahenge.",
            )
          )
            changeReact(resetReact);
        }}
      >
        {en ? "Reset React progress" : "React progress reset karo"}
      </button>
    </section>
  );
}

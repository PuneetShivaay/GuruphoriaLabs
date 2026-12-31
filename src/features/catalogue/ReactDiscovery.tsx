import { useState } from "react";
import { Link } from "react-router";
import { ArrowRight, Atom, BookOpen, ChevronDown } from "lucide-react";
import { lab, type Language } from "../../content";
import { reactLab, labPath } from "../../labs/registry";
import { outline, reactJourney, reactTopics } from "../../labs/react/catalogue";
import { useReactHistory } from "../history/store";
import { published, words } from "./catalogue";

const path = labPath(reactLab);
const minutes = outline.reduce((total, item) => total + item.minutes, 0);
type Props = { language: Language };
export function ReactCard({ language }: Props) {
  const t = words[language];
  const history = useReactHistory();
  const { started, done, url } = reactJourney(history);
  return (
    <article className="panel">
      <div className="card-top">
        <span className="tile">
          <Atom size={30} />
        </span>
        <span className="availability live">{t.live}</span>
      </div>
      <h3>
        <Link to={path}>{reactLab.name}</Link>
      </h3>
      <small>
        {t.intermediate} · {outline.length} {t.lessons} · ~{minutes} min
      </small>
      <p>{reactLab.description[language]}</p>
      <div className="tags">
        {reactLab.concepts.map((tag) => (
          <span key={tag}>{tag}</span>
        ))}
      </div>
      <small>
        {history.completed.length}/{outline.length} {t.finished}
      </small>
      <progress
        aria-label={reactLab.name}
        max={outline.length}
        value={history.completed.length}
      />
      <div className="card-actions">
        <Link to={started && !done ? url : path}>
          {done ? t.revisit : started ? t.continue : t.start}
          <ArrowRight size={16} />
        </Link>
        {started && <Link to={path}>{t.path}</Link>}
      </div>
    </article>
  );
}

export function ReactOverview({ language }: Props) {
  const t = words[language],
    en = language === "en";
  const history = useReactHistory();
  const { started, done, url, next } = reactJourney(history);
  return (
    <>
      <div className="overview">
        <p className="label">{en ? "Learn by Path" : "Path se seekhein"}</p>
        <h1>{reactLab.name}</h1>
        <p className="lead">
          {en
            ? "Follow a component from its first render to its last cleanup. Predict the next change, then try it in code."
            : "Pehle render se cleanup tak component ko dekho. Agla badlaav socho aur code mein aazmao."}
        </p>
        <p>
          {history.completed.length}/{outline.length} {t.finished} · ~{minutes}{" "}
          min
        </p>
        <Link className="primary" to={url}>
          {done
            ? t.revisitLesson
            : started
              ? t.active + " · " + next.title
              : t.startLesson}
          <ArrowRight size={17} />
        </Link>
        <p>
          {en
            ? "New to functions and events?"
            : "Functions aur events naye hain?"}{" "}
          <Link className="crumb" to={lab}>
            JavaScript Lab →
          </Link>
        </p>
      </div>
      <section className="panel syllabus">
        <div className="panelHead">
          <span className="tile">
            <Atom size={24} />
          </span>
          <div>
            <p className="label">
              {en ? "Learn by Topic" : "Topic se seekhein"}
            </p>
            <h2>{t.choose}</h2>
          </div>
        </div>
        {reactTopics.map((group, index) => {
          const lessons = outline.filter((item) => item.group === group);
          const completed = lessons.filter((item) =>
            history.completed.includes(item.id),
          ).length;
          return (
            <details
              className="react-topic"
              key={group}
              open={group === next.group}
            >
              <summary>
                <span className="topic-index" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span>{group}</span>
                <small
                  aria-label={
                    completed + " / " + lessons.length + " " + t.finished
                  }
                >
                  {completed}/{lessons.length}
                </small>
                <ChevronDown size={18} aria-hidden="true" />
              </summary>
              <ol>
                {lessons.map((item) => (
                  <li key={item.id}>
                    <Link to={item.url}>
                      <span className="number">{item.id.padStart(2, "0")}</span>
                      {item.title}
                      <small>
                        {history.completed.includes(item.id) ? "✓ · " : ""}
                        {item.minutes} min
                      </small>
                    </Link>
                  </li>
                ))}
              </ol>
            </details>
          );
        })}
      </section>
    </>
  );
}

export function LessonSearch({ language }: Props) {
  const [term, setTerm] = useState("");
  const en = language === "en";
  const query = term.trim().toLowerCase();
  const keyword =
    query === "useeffect" ? "effects" : query === "usestate" ? "state" : query;
  const matches = query
    ? [
        ...published.map((p) => ({
          url: p.url,
          title: p.title[language],
          topic: "JavaScript · " + p.name,
        })),
        ...outline.map((l) => ({
          url: l.url,
          title: l.title,
          topic: "React · " + l.group,
        })),
      ].filter((l) =>
        (l.topic + " " + l.title + " " + l.url).toLowerCase().includes(keyword),
      )
    : [];
  return (
    <div className="lesson-search">
      <label>
        <BookOpen size={18} />
        <input
          type="search"
          aria-label={en ? "Search lessons" : "Lesson dhoondo"}
          placeholder={
            en ? "Search lessons across labs" : "Saare labs mein lesson dhoondo"
          }
          value={term}
          onChange={(e) => setTerm(e.target.value)}
        />
      </label>
      {query && (
        <div className="panel">
          {matches.length ? (
            matches.map((item) => (
              <Link to={item.url} key={item.url}>
                {item.title}
                <small>{item.topic}</small>
              </Link>
            ))
          ) : (
            <p role="status">
              {en
                ? "No matching lessons. Try another topic."
                : "Lesson nahi mila. Doosra topic try karo."}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

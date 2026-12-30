import { Link, useNavigate } from "react-router";
import { outline } from "./foundations";
import { useState, useRef, useEffect, type ReactNode } from "react";
import { Maximize2, Minimize2 } from "lucide-react";
import type { Language } from "../../../content";
import { learningLabels } from "../../../features/learning/labels";
import { javascript } from "@codemirror/lang-javascript";
import {
  SourceEditor,
  type SourceEditorProps,
} from "../../../features/learning/SourceEditor";
const jsx = javascript({ jsx: true });

// Keep CodeMirror mounted during edits and seed it again only for explicit resets.
export function LessonEditor(props: SourceEditorProps) {
  const [initial] = useState(props.initial);
  return <SourceEditor {...props} initial={initial} syntax={jsx} />;
}

export type Progress = {
  language: Language;
  completed: string[];
  finish: () => void;
};
export function LessonShell({
  language,
  id,
  title,
  goal,
  children,
}: {
  language: Language;
  id: string;
  title: ReactNode;
  goal: string;
  children: ReactNode;
}) {
  const en = language === "en";
  const navigate = useNavigate();
  const previous = outline[Number(id) - 2];
  const [fullscreen, setFullscreen] = useState(false);
  const article = useRef<HTMLElement>(null);
  useEffect(() => {
    const change = () =>
      setFullscreen(document.fullscreenElement === article.current);
    document.addEventListener("fullscreenchange", change);
    return () => document.removeEventListener("fullscreenchange", change);
  }, []);
  return (
    <article ref={article} className="workbench batching">
      <div className="lesson-top">
        <div>
          <div className="trail">
            React Lab · Lesson {id.padStart(2, "0")} ·{" "}
            {en ? "Local preview" : "Local demo"}
          </div>
          <div className="heading">
            <h1>{title} </h1>
          </div>
          <p>{goal} </p>
        </div>
        <div className="lesson-tools">
          {document.fullscreenEnabled && (
            <button
              aria-label={
                fullscreen
                  ? learningLabels[language].exit
                  : learningLabels[language].full
              }
              onClick={() =>
                fullscreen
                  ? document.exitFullscreen()
                  : article.current?.requestFullscreen()
              }
            >
              {fullscreen ? <Minimize2 /> : <Maximize2 />}
            </button>
          )}
        </div>
      </div>
      <details className="course-topics">
        <summary>{en ? "Learn by topic" : "Topic se seekho"}</summary>
        <label>
          {en ? "Jump to a lesson" : "Lesson chuno"}{" "}
          <select
            value={id}
            onChange={(event) => {
              const target = outline.find(
                (item) => item.id === event.target.value,
              );
              if (target?.url) navigate(target.url);
            }}
          >
            {outline.map((item) => (
              <option key={item.id} value={item.id}>
                {item.id} · {item.title}
              </option>
            ))}
          </select>
        </label>
        {previous?.url && (
          <Link to={previous.url}>
            {en ? "Recommended first" : "Pehle dekho"} · {previous.title}
          </Link>
        )}
        <Link
          to={
            Number(id) >= 9
              ? "/labs/javascript/event-loop/zero-delay-timers"
              : "/labs/javascript/call-stack/basic-execution"
          }
          target="_blank"
          rel="noopener noreferrer"
        >
          JavaScript · {Number(id) >= 9 ? "Timers" : "Call stack"} ↗
        </Link>
      </details>
      {children}
    </article>
  );
}

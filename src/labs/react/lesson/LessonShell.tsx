import { EditorView } from "@codemirror/view";
import { ClassEntry } from "./classEntry";

import { Link, useNavigate } from "react-router";
import { outline } from "./foundations";
import { useContext, useState, useRef, useEffect, type ReactNode } from "react";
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
const wrappedJsx = [jsx, EditorView.lineWrapping];
export function LessonEditor({
  wrap,
  ...props
}: SourceEditorProps & { wrap?: boolean }) {
  const [initial] = useState(props.initial);
  return (
    <SourceEditor
      {...props}
      initial={initial}
      syntax={wrap ? wrappedJsx : jsx}
    />
  );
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
  variant,
}: {
  language: Language;
  id: string;
  title: ReactNode;
  goal: string;
  children: ReactNode;
  variant: number;
}) {
  const en = language === "en";
  const classroom = useContext(ClassEntry);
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
            <Link to="/labs/react">React Lab</Link> · Lesson{" "}
            {id.padStart(2, "0")} / {outline.length}
          </div>
          <div className="heading">
            <h1>{title} </h1>
          </div>
          <p>{goal} </p>
        </div>
        <div className="lesson-tools">
          {classroom && (
            <button
              className="enter-class"
              onClick={() => {
                if (document.fullscreenElement) void document.exitFullscreen();
                classroom.enter(variant);
              }}
            >
              Teacher Mode
            </button>
          )}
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

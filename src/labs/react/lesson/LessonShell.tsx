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
            React Lab · Lesson 0{id} · {en ? "Local preview" : "Local demo"}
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
      {children}
    </article>
  );
}

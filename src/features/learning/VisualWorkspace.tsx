import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { Circle, CircleCheck, CircleDot, ListTree } from "lucide-react";
import type { Language } from "../../content";
import { learningLabels } from "./labels";
import "./visual-workspace.css";

type LessonLink = {
  id: string;
  title: string;
  group: string;
  url?: string;
};

type WorkspaceProps = {
  language: Language;
  lessons: readonly LessonLink[];
  current: string;
  completed: readonly string[];
  step: number;
  total: number;
  visualization: ReactNode;
  guidance: ReactNode;
  code: ReactNode;
  controls: ReactNode;
};

function Curriculum({
  language,
  lessons,
  current,
  completed,
}: Pick<WorkspaceProps, "language" | "lessons" | "current" | "completed">) {
  const [expanded, setExpanded] = useState(false);
  const listId = useId();
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const container = list.current;
    const selected = container?.querySelector<HTMLElement>(
      '[aria-current="page"]',
    );
    if (container && selected)
      container.scrollTop = selected.offsetTop - container.clientHeight / 2;
  }, [current, expanded, language]);
  const label = language === "en" ? "Learning path" : "Seekhne ka raasta";
  const count = lessons.filter((lesson) =>
    completed.includes(lesson.id),
  ).length;
  return (
    <nav className="learning-path surface" aria-label={label}>
      <div className="path-heading">
        <span>
          <ListTree size={18} />
          {label}
        </span>
        <button
          aria-controls={listId}
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          <ListTree size={18} />
          {label}
        </button>
        <strong>
          {count} / {lessons.length}
        </strong>
      </div>
      <progress value={count} max={lessons.length} aria-label={label} />
      <ol ref={list} id={listId} className={expanded ? "expanded" : ""}>
        {lessons.map(({ id, title, url, group }, index) => {
          const active = current === id;
          const done = completed.includes(id);
          const Icon = done ? CircleCheck : active ? CircleDot : Circle;
          return (
            <li key={id}>
              {lessons[index - 1]?.group !== group && <h3>{group}</h3>}
              {url ? (
                <Link
                  to={url}
                  aria-current={active ? "page" : undefined}
                  aria-label={
                    done
                      ? title +
                        " · " +
                        (language === "en" ? "Completed" : "Poora hua")
                      : title
                  }
                >
                  <Icon size={15} aria-hidden="true" />
                  {title}
                </Link>
              ) : (
                <span className="future-lesson" aria-disabled="true">
                  <Circle size={15} />
                  {title}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

// The lab supplies already-visible content. This layout owns no execution or progress state.
export function VisualWorkspace(props: WorkspaceProps) {
  const { language, step, total, visualization, guidance, code, controls } =
    props;
  return (
    <div className="visual-workspace">
      <Curriculum
        language={language}
        lessons={props.lessons}
        current={props.current}
        completed={props.completed}
      />
      <div className="visual-stage">
        {visualization}
        {controls}
      </div>
      <div className="step-detail">
        <div className="step-card surface">
          {total > 0 && (
            <div className="step-position">
              {language === "en" ? "Step guide" : "Step samjho"}
              <progress
                aria-label={learningLabels[language].step}
                max={total}
                value={step}
              />
            </div>
          )}
          {guidance}
        </div>
        {code}
      </div>
    </div>
  );
}

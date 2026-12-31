import { useCallback, useEffect, useRef, useState } from "react";
import type { Language } from "../../../content";
import type { ClassSession } from "../../../features/teacher/Classroom";
import { usePresentation } from "../../../features/teacher/usePresentation";
import { Controls } from "../../../features/playback/Controls";
import { usePlayback } from "../../../features/playback/usePlayback";
import { Guidance } from "../../../features/learning/Guidance";
import { LessonEditor } from "./LessonShell";
import {
  classLessons,
  checkpoint,
  type Material,
  type ClassLesson,
} from "./classMaterials";
import { ClassComparison, ClassVisual, useClassRun } from "./ClassVisual";
import { ClassShare } from "./ClassShare";
import { inspectFrame } from "./frames";
import { readFrame, explainFrame } from "./batching";
import { limits } from "../engine/model";
import "../../../features/teacher/teacher.css";
import "./classroom.css";

type Props = {
  initial: ClassLesson;
  choice: number;
  shared: Material | null;
  language: Language;
  session: ClassSession;
};
function prepared(lesson: ClassLesson, index: number): Material {
  const item = lesson.content.examples[index]!;
  return {
    version: 1,
    lesson: lesson.key,
    example: item.id,
    source: item.source,
  };
}
export function ReactClassroom({
  initial,
  choice,
  shared,
  language,
  session,
}: Props) {
  const en = language === "en";
  const [current, setCurrent] = useState({
    item: shared ?? prepared(initial, choice),
    revision: 0,
    autorun: !shared,
  });
  const [sequence, setSequence] = useState<Material[]>([]);
  const [view, setView] = useState("standard");
  const [hidden, setHidden] = useState(false);
  const [shortcuts, setShortcuts] = useState(true);
  const stage = useRef<HTMLElement>(null);
  const lesson = classLessons.find((item) => item.key === current.item.lesson)!;
  const index = lesson.content.examples.findIndex(
    (item) => item.id === current.item.example,
  );
  const original = lesson.content.examples[index]!.source;
  const [code, setCode] = useState(current.item.source);
  const material = { ...current.item, source: code };
  const valid = !!code.trim() && code.length <= limits.source;
  function load(item: Material, autorun = true) {
    if (
      code !== original &&
      code !== item.source &&
      !sequence.some(
        (entry) => entry.source === code && entry.lesson === lesson.key,
      ) &&
      !window.confirm(en ? "Replace this live edit?" : "Live edit badlein?")
    )
      return;
    setCurrent({ item, revision: current.revision + 1, autorun });
    setCode(item.source);
  }
  useEffect(() => {
    stage.current?.focus();
    function keys(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.isComposing ||
        event.repeat
      )
        return;
      if (event.key === "Escape") setHidden(false);
      if (
        !shortcuts ||
        event.key.toLowerCase() !== "h" ||
        (event.target instanceof Element &&
          event.target.closest("input,select,textarea,[contenteditable]"))
      )
        return;
      event.preventDefault();
      setHidden((value) => !value);
    }
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [shortcuts]);
  return (
    <article
      ref={stage}
      tabIndex={-1}
      className={"workbench batching classroom react-class " + view}
      lang={language}
    >
      {hidden ? (
        <button className="restore-class" onClick={() => setHidden(false)}>
          {en ? "Show controls" : "Controls dikhao"}
        </button>
      ) : (
        <section className="teacher-tools" aria-label="Teacher Mode">
          <div className="teacher-row">
            <strong>Teacher Mode</strong>
            <select
              aria-label="Class lesson"
              value={lesson.key}
              onChange={(event) =>
                load(
                  prepared(
                    classLessons.find(
                      (item) => item.key === event.target.value,
                    )!,
                    0,
                  ),
                )
              }
            >
              {classLessons.map((item) => (
                <option key={item.key} value={item.key}>
                  {item.key} · {item.name}
                </option>
              ))}
            </select>
            <select
              aria-label="Class example"
              value={index}
              onChange={(event) =>
                load(prepared(lesson, Number(event.target.value)))
              }
            >
              {lesson.content.examples.map((item, i) => (
                <option key={item.id} value={i}>
                  {item.name[language]}
                </option>
              ))}
            </select>
            <select
              aria-label="Class language"
              value={language}
              onChange={(event) =>
                session.setLanguage(event.target.value as Language)
              }
            >
              <option value="en">English</option>
              <option value="hi-Latn">Hinglish</option>
            </select>
            <button className="leave" onClick={session.exit}>
              {en ? "Exit Teacher Mode" : "Teacher Mode se niklo"}
            </button>
          </div>
          <div className="teacher-row">
            <select
              aria-label="Display mode"
              value={view}
              onChange={(event) => setView(event.target.value)}
            >
              <option value="standard">Standard</option>
              <option value="presentation">Presentation</option>
              <option value="recording">Recording · OBS</option>
            </select>
            <select
              aria-label="Text size"
              value={session.scale}
              onChange={(event) => session.setScale(Number(event.target.value))}
            >
              {[100, 125, 150, 175, 200].map((n) => (
                <option key={n} value={n}>
                  {n}%
                </option>
              ))}
            </select>
            {document.fullscreenEnabled && (
              <button
                onClick={() =>
                  document.fullscreenElement
                    ? document.exitFullscreen()
                    : stage.current?.requestFullscreen()
                }
              >
                Fullscreen
              </button>
            )}
            <button
              onClick={() => {
                setHidden(true);
                stage.current?.focus();
              }}
            >
              {en ? "Hide controls" : "Controls chhupao"}
            </button>
            <details>
              <summary>{en ? "Shortcuts" : "Shortcut keys"}</summary>
              <label>
                <input
                  type="checkbox"
                  checked={shortcuts}
                  onChange={(event) => setShortcuts(event.target.checked)}
                />
                {en ? "Enable shortcuts" : "Shortcuts chalao"}
              </label>
              <p>
                {en
                  ? "Space plays or pauses · ← / → step · R restart · O reveal output · G guide · H controls · Esc restore controls"
                  : "Space chalao ya roko · ← / → kadam · R phir se · O output · G guide · H controls · Esc controls dikhao"}
              </p>
            </details>
          </div>
          <div className="teacher-row">
            <details>
              <summary>
                {en ? "Teaching sequence" : "Class ka kram"} · {sequence.length}
              </summary>
              <p>
                {en
                  ? "Temporary · cleared when you exit."
                  : "Exit karte hi hat jaayega."}
              </p>
              <button
                disabled={!valid || sequence.length >= 30}
                onClick={() => setSequence([...sequence, material])}
              >
                {en ? "Add current example" : "Ye example jodo"}
              </button>
              {sequence.map((entry, i) => (
                <div key={i}>
                  <button onClick={() => load(entry, false)}>
                    {i + 1} ·{" "}
                    {
                      classLessons.find((item) => item.key === entry.lesson)
                        ?.name
                    }{" "}
                    · {entry.example}
                  </button>
                  <button
                    aria-label={"Remove " + (i + 1)}
                    onClick={() =>
                      setSequence(
                        sequence.filter((_, position) => position !== i),
                      )
                    }
                  >
                    ×
                  </button>
                </div>
              ))}
            </details>
            <ClassShare
              key={current.revision}
              material={material}
              original={original}
              path={lesson.url}
              language={language}
              load={(item) => load(item, false)}
            />
          </div>
        </section>
      )}
      <div className="class-board" style={{ zoom: session.scale / 100 }}>
        <h1>
          {lesson.name} · {lesson.content.examples[index]!.name[language]}
        </h1>
        <Demonstration
          key={current.revision}
          lesson={lesson}
          language={language}
          hidden={hidden}
          shortcuts={shortcuts}
          initial={current.item.source}
          autorun={current.autorun}
          code={code}
          edit={setCode}
          valid={valid}
          reset={() => load(prepared(lesson, index))}
        />
      </div>
    </article>
  );
}

function Demonstration({
  lesson,
  language,
  hidden,
  shortcuts,
  initial,
  autorun,
  code,
  edit,
  valid,
  reset,
}: {
  lesson: ClassLesson;
  language: Language;
  hidden: boolean;
  shortcuts: boolean;
  initial: string;
  autorun: boolean;
  code: string;
  edit: (source: string) => void;
  valid: boolean;
  reset: () => void;
}) {
  const en = language === "en";
  const [job, setJob] = useState(autorun ? { source: initial } : null);
  const [compare, setCompare] = useState("");
  const result = useClassRun(lesson, job);
  const trace = result?.ok ? result.trace : [];
  const player = usePlayback(trace.length, 0, 1800);
  const presentation = usePresentation(
    true,
    player,
    trace.length,
    1,
    shortcuts,
  );
  const { cover } = presentation;
  const onEdit = useCallback(
    (value: string) => {
      cover();
      setJob(null);
      edit(value);
    },
    [cover, edit],
  );
  const visible = presentation.all || presentation.visible > 0;
  const stop = checkpoint(lesson.key, trace);
  const frame = inspectFrame(trace, player.index, language);
  const explanation =
    frame && lesson.key === "5"
      ? explainFrame(readFrame(trace, player.index), language)
      : null;
  const error = result && !result.ok ? result.error : undefined;
  const comparison = lesson.content.examples.find(
    (item) => item.id === compare,
  );
  function run() {
    cover();
    player.restore(0, player.speed);
    setJob({ source: code });
  }
  return (
    <>
      {!hidden && (
        <div className="teacher-tools">
          <div className="teacher-row">
            <button
              aria-pressed={visible}
              disabled={!frame}
              onClick={() => {
                if (visible) presentation.hideOutput();
                else presentation.toggleOutput();
              }}
            >
              {visible
                ? en
                  ? "Hide output"
                  : "Output chhupao"
                : en
                  ? "Show output"
                  : "Output dikhao"}
            </button>
            <button
              disabled={!frame}
              aria-pressed={presentation.guide}
              onClick={presentation.toggleGuide}
            >
              {presentation.guide
                ? en
                  ? "Hide explanation"
                  : "Explanation chhupao"
                : en
                  ? "Show explanation"
                  : "Explanation dikhao"}
            </button>
            <button
              disabled={!frame}
              onClick={() => {
                if (!visible) presentation.toggleOutput();
                if (!presentation.guide) presentation.toggleGuide();
              }}
            >
              {en ? "Reveal all" : "Sab dikhao"}
            </button>
            <button onClick={cover}>
              {en ? "Hide answers" : "Jawaab chhupao"}
            </button>
            <button
              disabled={stop.index < 0}
              onClick={() => {
                cover();
                player.seek(stop.index);
              }}
            >
              {en ? "Checkpoint" : "Sawaal par roko"}
            </button>
            <select
              aria-label="Compare example"
              value={compare}
              onChange={(event) => {
                cover();
                setCompare(event.target.value);
              }}
            >
              <option value="">{en ? "Compare example" : "Tulna karo"}</option>
              {lesson.content.examples.map((item) => (
                <option value={item.id} key={item.id}>
                  {item.name[language]}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
      <p className="class-question">
        {player.index === stop.index
          ? stop.prompt[language]
          : lesson.prompt[language]}
      </p>
      <div className="class-columns">
        <div className="code-pane">
          <div className="file-bar">
            <b>JSX</b> App.jsx
            {!hidden && (
              <>
                <button onClick={reset}>{en ? "Restore" : "Wapas"}</button>
                <button className="run" disabled={!valid} onClick={run}>
                  {en ? "Run" : "Chalao"}
                </button>
              </>
            )}
          </div>
          <LessonEditor
            wrap
            key={language + String(hidden)}
            initial={code}
            label={en ? "Teaching code" : "Teacher ka code"}
            readOnly={hidden}
            invalid={!!error}
            line={
              error?.at.line ??
              (visible || presentation.guide ? frame?.event.at.line : undefined)
            }
            onEdit={onEdit}
          />
        </div>
        <div className="class-right">
          <section className="surface batch-stage">
            {!frame ? (
              <div className="batch-notice" role="status">
                {error
                  ? en
                    ? "Check the highlighted line."
                    : "Highlight waali line dekho."
                  : job
                    ? en
                      ? "Preparing…"
                      : "Taiyaar ho raha hai…"
                    : en
                      ? "Review the code, then choose Run."
                      : "Code dekho aur Chalao dabao."}
              </div>
            ) : visible ? (
              <ClassVisual
                lesson={lesson}
                language={language}
                trace={trace}
                index={player.index}
              />
            ) : (
              <div className="batch-notice">
                {en ? "Output hidden" : "Output chhupa hai"}
              </div>
            )}
          </section>
          {(error || (presentation.guide && frame)) && (
            <div className="surface">
              <Guidance language={language} diagnostic={error}>
                <strong>
                  {explanation?.[0] ?? frame?.event.phase.toUpperCase()}
                </strong>
                <p>{explanation?.[1] ?? frame?.explanation}</p>
              </Guidance>
            </div>
          )}
          {!hidden && <Controls language={language} player={player} />}
        </div>
      </div>
      {comparison && (
        <ClassComparison
          key={compare}
          lesson={lesson}
          language={language}
          source={comparison.source}
          visible={visible && !!frame}
        />
      )}
    </>
  );
}

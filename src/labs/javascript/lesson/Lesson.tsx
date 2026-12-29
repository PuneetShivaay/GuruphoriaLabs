import { Controls } from "../../../features/playback/Controls";
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Link, useLocation, useNavigate } from "react-router";
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Layers,
  Maximize2,
  Minimize2,
  Lightbulb,
  Play,
  SquareTerminal,
  Undo2,
  Presentation,
} from "lucide-react";
import { lab, type Language } from "../../../content";
import { usePlayback } from "../../../features/playback/usePlayback";
import { simulate } from "../engine/simulate";
import type { Result, Step } from "../engine/model";
import type { LessonContent } from "./lessons";
import { Queues } from "./Queues";
import { labels, explain, nextLine, show } from "./guide";
import "./lesson.css";
import { published } from "../../../features/catalogue/catalogue";
import { TeacherTools } from "../../../features/teacher/TeacherTools";
import { usePresentation } from "../../../features/teacher/usePresentation";
import {
  Prediction,
  Predictions,
} from "../../../features/prediction/Prediction";
import { questionFor } from "./questions";

const Editor = lazy(() => import("./Editor"));

type Props = {
  language: Language;
  title: string;
  completed: boolean;
  content: LessonContent;
  topic: { slug: string; name: string };
  initialStep: number;
  onVisit: (visit: { id: string; step: number }) => void;
  onComplete: (id: string) => void;
};
function StatePanels({
  step,
  limit,
  language,
}: {
  limit: number;
  step?: Step | undefined;
  language: Language;
}) {
  const t = labels[language];
  const output = step?.output.slice(0, limit);
  const consoleRef = useRef<HTMLDivElement>(null);
  const frames = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (consoleRef.current)
      consoleRef.current.scrollTop = consoleRef.current.scrollHeight;
    if (frames.current) frames.current.scrollTop = 0;
  }, [step, limit]);
  return (
    <div className="state-panels">
      <section className="surface stack">
        <h2>
          <Layers size={18} />
          Call Stack<span className="count">{step?.stack.length ?? 0}</span>
        </h2>
        <div className="frames" ref={frames} tabIndex={0}>
          {step?.stack.length ? (
            step.stack
              .slice()
              .reverse()
              .map((frame, i) => (
                <div
                  key={frame.id}
                  className={"frame " + (i === 0 ? "current" : "")}
                >
                  <div>
                    <strong>{frame.id ? frame.name + "()" : frame.name}</strong>
                    {limit === Infinity &&
                      Object.entries(frame.locals).map(([name, value]) => (
                        <code key={name}>
                          {name} = {show(value)}
                        </code>
                      ))}
                  </div>
                  <span>{i === 0 ? t.active : t.waiting}</span>
                </div>
              ))
          ) : (
            <p>{step ? t.empty : "—"}</p>
          )}
        </div>
      </section>
      <section className="surface console">
        <h2>
          <SquareTerminal size={18} />
          Console
        </h2>
        <div ref={consoleRef} tabIndex={0} className="output">
          {output?.length ? (
            output.map((row, i) => (
              <pre key={i}>
                <span>› </span>
                {row
                  .map((value) =>
                    typeof value === "object" ? show(value) : String(value),
                  )
                  .join(" ")}
              </pre>
            ))
          ) : (
            <p>
              {limit !== Infinity
                ? language === "en"
                  ? "Output hidden"
                  : "Output chhupa hai"
                : t.output}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

type ClassSession = {
  choice: number;
  url: string;
  scale: number;
  setScale: (value: number) => void;
  setLanguage: (value: Language) => void;
  select: (slug: string) => void;
  exit: () => void;
};
const ignore = () => {};
export default function Lesson(props: Props) {
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const direct = params.has("teach");
  const [teaching, setTeaching] = useState(direct);
  const [slug, setSlug] = useState(props.topic.slug);
  const [language, setLanguage] = useState<Language>(
    direct && params.get("lang") === "hi-Latn"
      ? "hi-Latn"
      : direct && params.get("lang") === "en"
        ? "en"
        : props.language,
  );
  const [scale, setScale] = useState(100);
  const lesson = published.find((topic) => topic.slug === slug)!;
  const choice =
    slug === props.topic.slug
      ? Math.max(
          0,
          lesson.content.examples.findIndex(
            (item) => item.id === params.get("teach"),
          ),
        )
      : 0;
  function exit() {
    setTeaching(false);
    if (direct) void navigate(location.pathname, { replace: true });
  }
  return (
    <>
      {(!direct || !teaching) && (
        <div hidden={teaching}>
          <Workspace
            {...props}
            inactive={teaching}
            enter={() => {
              setLanguage(props.language);
              setSlug(props.topic.slug);
              setTeaching(true);
            }}
          />
        </div>
      )}
      {teaching && (
        <Predictions>
          <div className="teacher-stage" lang={language}>
            <Workspace
              key={slug}
              topic={lesson}
              content={lesson.content}
              language={language}
              title={lesson.title[language]}
              completed={false}
              initialStep={0}
              onComplete={ignore}
              onVisit={ignore}
              classroom={{
                choice,
                url: lesson.url,
                scale,
                setScale,
                setLanguage,
                select: setSlug,
                exit,
              }}
            />
          </div>
        </Predictions>
      )}
    </>
  );
}
function Workspace({
  content,
  topic,
  language,
  title,
  completed,
  initialStep,
  onVisit,
  onComplete,
  enter,
  classroom,
  inactive = false,
}: Props & {
  enter?: () => void;
  classroom?: ClassSession;
  inactive?: boolean;
}) {
  const t = labels[language];
  const [choice, setChoice] = useState(classroom?.choice ?? 0);
  const [mode, setMode] = useState<"Learn" | "Predict" | "Experiment">("Learn");
  const [revealed, setRevealed] = useState(false);
  const en = language === "en";
  const example = content.examples[choice]!;
  const [source, setSource] = useState(example.source);
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<Result>();
  const [busy, setBusy] = useState(true);
  const [fullscreen, setFullscreen] = useState(
    () =>
      !!classroom &&
      !!document.fullscreenElement?.classList.contains("teacher-stage"),
  );
  const job = useRef<AbortController | null>(null);
  const workspace = useRef<HTMLElement>(null);
  const steps = result?.ok ? result.steps : [];
  const error = result && !result.ok ? result.error : undefined;
  const player = usePlayback(steps.length, initialStep);
  const { index, seek, play } = player;
  const step = steps[index];
  const presenting = !!classroom;
  const display = usePresentation(
    presenting,
    player,
    mode === "Predict" && !revealed ? 0 : steps.length,
    step?.output.length ?? 0,
  );
  const limit = display.all ? Infinity : display.visible;
  const { cover } = display;
  useEffect(() => {
    if (presenting) workspace.current?.focus();
  }, [presenting]);

  const finished = step?.event.key === content.completion;
  const original = source === example.source;
  const guided = original && example.required;
  useEffect(() => {
    if (!inactive && step && guided && !completed && !finished)
      onVisit({ id: content.id, step: index });
  }, [inactive, step, guided, completed, finished, onVisit, content.id, index]);
  const line = nextLine(steps[index + 1]);
  const guide = step ? explain(step, language, limit !== Infinity) : null;

  const edit = useCallback(
    (code: string) => {
      cover();
      setMode("Experiment");
      job.current?.abort();
      setBusy(false);
      setSource(code);
      setResult(undefined);
    },
    [cover],
  );
  const prepare = useCallback(async (code: string) => {
    job.current?.abort();
    const controller = new AbortController();
    job.current = controller;
    setBusy(true);
    setResult(undefined);
    const trace = await simulate(code, controller.signal);
    if (controller.signal.aborted) return false;
    setResult(trace);
    setBusy(false);
    return trace.ok;
  }, []);
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) void prepare(example.source);
    });
    return () => {
      active = false;
      job.current?.abort();
    };
  }, [example, prepare]);
  useEffect(() => {
    if (!inactive && finished && guided) onComplete(content.id);
  }, [inactive, finished, guided, onComplete, content.id]);
  useEffect(() => {
    const change = () =>
      setFullscreen(!!document.fullscreenElement?.contains(workspace.current));
    document.addEventListener("fullscreenchange", change);
    return () => document.removeEventListener("fullscreenchange", change);
  }, []);

  function resetCode(id: number) {
    if (!original && !window.confirm(choice === id ? t.discard : t.switch))
      return;
    seek(0);
    const next = content.examples[id]!;
    edit(next.source);
    setMode("Learn");
    setRevealed(false);
    setRevision((v) => v + 1);
    if (choice === id) void prepare(next.source);
    else setChoice(id);
  }
  function run() {
    if (busy) {
      job.current?.abort();
      setBusy(false);
      return;
    }
    seek(0);
    if (!source.trim()) return;
    void prepare(source).then((ok) => {
      if (ok) play();
    });
  }

  return (
    <article
      ref={workspace}
      tabIndex={-1}
      className={classroom ? "workbench classroom" : "workbench"}
      style={
        classroom
          ? ({
              "--class-size": classroom.scale / 100 + "rem",
            } as React.CSSProperties)
          : undefined
      }
    >
      {classroom && (
        <TeacherTools
          controls={display}
          language={language}
          changeLanguage={classroom.setLanguage}
          scale={classroom.scale}
          setScale={classroom.setScale}
          source={source}
          filename={topic.slug + "-" + example.id}
          path={classroom.url}
          example={example.id}
          exit={() => {
            if (
              original ||
              window.confirm(
                en
                  ? "Leave and discard classroom edits?"
                  : "Class ke changes hata kar niklein?",
              )
            )
              classroom.exit();
          }}
        />
      )}
      <div className="lesson-top">
        <div>
          {!classroom && (
            <div className="trail">
              <Link to={lab}>JavaScript Lab</Link>
              <ChevronRight size={14} />
              <Link to={lab + "/" + topic.slug}>{topic.name}</Link>
            </div>
          )}
          <div className="heading">
            <h1>{title}</h1>
            {completed ? (
              <span className="complete">
                <CheckCircle2 size={16} />
                {t.complete}
              </span>
            ) : (
              <span>
                <Clock3 size={15} />
                {content.minutes} {t.time}
              </span>
            )}
          </div>
        </div>
        <div className="lesson-tools">
          {enter && (
            <button
              className="enter-class"
              disabled={busy}
              onClick={() => {
                player.pause();
                if (fullscreen) void document.exitFullscreen();
                enter();
              }}
            >
              <Presentation size={17} />
              Teacher Mode
            </button>
          )}
          {classroom && (
            <select
              aria-label={en ? "Class topic" : "Class ka topic"}
              value={topic.slug}
              onChange={(e) => {
                if (original || window.confirm(t.switch))
                  classroom.select(e.target.value);
              }}
            >
              {published.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </select>
          )}
          <select
            value={choice}
            aria-label={t.example}
            onChange={(e) => resetCode(Number(e.target.value))}
          >
            {content.examples.map((item, i) => (
              <option key={item.id} value={i}>
                {item.required ? t.required : t.optional} ·{" "}
                {item.name[language]}
              </option>
            ))}
          </select>
          {document.fullscreenEnabled && (
            <button
              aria-label={fullscreen ? t.exit : t.full}
              title={fullscreen ? t.exit : t.full}
              onClick={() =>
                fullscreen
                  ? document.exitFullscreen()
                  : (
                      workspace.current?.closest(".teacher-stage") ??
                      workspace.current
                    )?.requestFullscreen()
              }
            >
              {fullscreen ? <Minimize2 /> : <Maximize2 />}
            </button>
          )}
        </div>
      </div>
      <div className="modes">
        {(["Learn", "Predict", "Experiment"] as const).map((name) => (
          <button
            key={name}
            aria-pressed={mode === name}
            disabled={name !== "Experiment" && !original}
            onClick={() => {
              if (mode === name) return;
              cover();
              seek(0);
              setRevealed(false);
              setMode(name);
              if (!result && !busy) void prepare(example.source);
            }}
          >
            {name}
          </button>
        ))}
      </div>
      {mode === "Experiment" && (
        <p className="experiment-note">
          {en
            ? "Edit the code and run to the end to compare outputs. Restore code to return to Learn or Predict."
            : "Code badlo aur output compare karne ke liye end tak chalao. Learn ya Predict ke liye original code restore karo."}
        </p>
      )}
      {mode === "Predict" && (
        <div className="quiz-grid">
          {!revealed && <pre tabIndex={0}>{example.source}</pre>}
          <Prediction
            key={example.id}
            question={questionFor(example)}
            language={language}
            hideFeedback={presenting && !display.guide}
            reveal={(show) => {
              cover();
              seek(0);
              setRevealed(show);
            }}
          />
        </div>
      )}
      {(mode !== "Predict" || revealed) && (
        <>
          <div className="work-grid">
            <section className="code-pane" aria-label={t.editor}>
              <div className="file-bar">
                <b>JS</b>main.js
                <button
                  disabled={original}
                  title={t.restore}
                  aria-label={t.restore}
                  onClick={() => resetCode(choice)}
                >
                  <Undo2 size={17} />
                </button>
                <button className="run" onClick={run} disabled={!source.trim()}>
                  {!busy && <Play size={14} fill="currentColor" />}
                  {busy ? t.cancel : t.run}
                </button>
              </div>
              <Suspense
                fallback={
                  <pre className="editor-loading">{example.source}</pre>
                }
              >
                <Editor
                  key={example.id + revision}
                  initial={example.source}
                  line={error?.at.line ?? line}
                  invalid={!!error}
                  onEdit={edit}
                />
              </Suspense>
              <div className="line-info">
                {line ? (
                  <>
                    <ArrowRight size={15} />
                    {t.instruction} · {line}
                  </>
                ) : error ? (
                  t.error
                ) : busy ? (
                  t.loading
                ) : finished ? (
                  t.done
                ) : step ? (
                  step.loop ? (
                    "Event loop"
                  ) : (
                    t.ending
                  )
                ) : (
                  t.edit
                )}
              </div>
            </section>
            <StatePanels language={language} step={step} limit={limit} />
          </div>
          {(topic.slug !== "call-stack" || steps.at(-1)?.loop) && (
            <Queues
              language={language}
              state={step?.loop}
              hideValues={limit !== Infinity}
            />
          )}
          {(display.guide || error) && (
            <div
              className={"guide" + (error ? " invalid" : "")}
              role={error ? "alert" : "status"}
              aria-live="polite"
            >
              <Lightbulb size={22} />
              <div>
                {error ? (
                  <>
                    <strong>
                      {t.error} · {t.line} {error.at.line}, {t.column}{" "}
                      {error.at.column}
                    </strong>
                    <p>{error.message}</p>
                  </>
                ) : guide ? (
                  <>
                    <strong>
                      {finished && guided && !presenting
                        ? t.complete
                        : guide[0]}
                    </strong>
                    <p>
                      {step?.event.key === "start" && original
                        ? content.goal[language]
                        : guide[1]}{" "}
                      {finished && !guided && !completed && !presenting
                        ? t.finish
                        : ""}
                    </p>
                  </>
                ) : (
                  <strong>
                    {busy ? t.loading : source.trim() ? t.edit : t.noCode}
                  </strong>
                )}
              </div>
            </div>
          )}
          <Controls player={player} length={steps.length} t={t} />
          {finished && !original && limit === Infinity && (
            <section className="comparison">
              <div>
                <strong>{en ? "Original output" : "Original ka output"}</strong>
                <pre>
                  {example.expected.map((row) => row.join(" ")).join("\n")}
                </pre>
              </div>
              <div>
                <strong>{en ? "Edited output" : "Badle code ka output"}</strong>
                <pre>
                  {step.output
                    .map((row) =>
                      row
                        .map((v) =>
                          typeof v === "object" ? show(v) : String(v),
                        )
                        .join(" "),
                    )
                    .join("\n") || "—"}
                </pre>
              </div>
            </section>
          )}
        </>
      )}
    </article>
  );
}

import {
  Classroom,
  type ClassSession,
} from "../../../features/teacher/Classroom";
import {
  ModeSelector,
  ExampleSelector,
  LessonSelector,
  LessonTrail,
} from "../../../features/learning/LessonNavigation";
import { Guidance } from "../../../features/learning/Guidance";
import {
  exampleIndex,
  type LearningMode,
} from "../../../features/learning/options";
import { javascriptLab } from "../../registry";
import {
  storeDraft,
  useGuest,
  complete,
} from "../../../features/history/store";
import {
  compatible,
  engineVersion,
  lessonVersion,
} from "../../../features/history/model";
import { Sharing } from "./Sharing";
import { readShare } from "./shareLink";
import { LessonActions } from "../../../features/history/Progress";
import type { Attempt } from "../../../features/prediction/scoring";
import { Controls } from "../../../features/playback/Controls";
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Link, useLocation } from "react-router";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  Layers,
  Maximize2,
  Minimize2,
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
import { EventLoopView } from "./EventLoopView";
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

import { VisualWorkspace } from "../../../features/learning/VisualWorkspace";
function linksFor(language: Language) {
  return published.map((item) => ({
    id: item.content.id,
    title: item.title[language],
    group: item.name,
    url: item.url,
  }));
}
const lessonLinks = { en: linksFor("en"), "hi-Latn": linksFor("hi-Latn") };
const Editor = lazy(() => import("./Editor"));

type Props = {
  language: Language;
  title: string;
  completed: boolean;
  content: LessonContent;
  topic: (typeof published)[number];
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

export default function Lesson(props: Props) {
  const location = useLocation();
  const direct = new URLSearchParams(location.search).has("teach");
  if (location.hash.startsWith("#share")) {
    const shared = direct ? undefined : readShare(location.hash, props.content);
    const en = props.language === "en";
    return (
      <Predictions>
        <div className="lesson-path">
          <span role={shared ? undefined : "alert"}>
            {shared
              ? en
                ? "Shared preview · Changes stay here and won’t replace your draft."
                : "Shared preview · Aapka draft nahi badlega."
              : en
                ? "Invalid shared link. Ask for a new link."
                : "Link sahi nahi hai. Naya link maango."}
          </span>
          <Link to={location.pathname}>
            {en ? "Return to your lesson" : "Lesson par waapas jao"}
          </Link>
        </div>
        {shared && <Workspace {...props} completed={false} shared={shared} />}
      </Predictions>
    );
  }
  return (
    <Classroom
      initial={props.topic}
      lessons={published}
      language={props.language}
      learner={(inactive, enter) => (
        <Workspace {...props} inactive={inactive} enter={enter} />
      )}
      teacher={(lesson, language, classroom) => (
        <Workspace
          key={lesson.key}
          topic={lesson}
          content={lesson.content}
          language={language}
          title={lesson.title[language]}
          completed={false}
          classroom={classroom}
        />
      )}
    />
  );
}
function Workspace({
  content,
  topic,
  language,
  title,
  completed,
  enter,
  shared,
  classroom,
  inactive = false,
}: Props & {
  enter?: () => void;
  shared?: { choice: number; source: string };
  classroom?: ClassSession;
  inactive?: boolean;
}) {
  const t = labels[language];
  const { history } = useGuest();
  const isolated = !!classroom || !!shared;
  const [resumed] = useState(() =>
    isolated ? undefined : history.drafts.find((d) => d.lesson === content.id),
  );
  const [choice, setChoice] = useState(
    () =>
      classroom?.choice ??
      shared?.choice ??
      exampleIndex(content.examples, resumed?.example),
  );
  const example = content.examples[choice]!;
  const [stale, setStale] = useState(!!resumed && !compatible(resumed));
  const [seed, setSeed] = useState({
    code: shared?.source ?? resumed?.source ?? example.source,
    manual: stale,
  });
  const [mode, setMode] = useState<LearningMode>(
    seed.code !== example.source || stale
      ? "Experiment"
      : (resumed?.mode ?? "Learn"),
  );
  const [answer, setAnswer] = useState<Attempt | null>(
    mode === "Predict" ? (resumed?.result ?? null) : null,
  );
  const revealed = answer !== null;
  const en = language === "en";
  const [source, setSource] = useState(seed.code);
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<Result>();
  const [busy, setBusy] = useState(!stale);
  const [fullscreen, setFullscreen] = useState(
    () =>
      !!classroom &&
      !!document.fullscreenElement?.classList.contains("teacher-stage"),
  );
  const job = useRef<AbortController | null>(null);
  const workspace = useRef<HTMLElement>(null);
  const steps = result?.ok ? result.steps : [];
  const error = result && !result.ok ? result.error : undefined;
  const player = usePlayback(
    steps.length,
    stale ? 0 : (resumed?.step ?? 0),
    2200,
    resumed?.speed,
  );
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
  const speed = player.speed;
  const draftStep = step ? index : 0;
  const lesson = content.id;
  const exampleId = example.id;
  useEffect(() => {
    if (isolated || busy || stale) return;
    storeDraft({
      lesson,
      example: exampleId,
      source,
      mode,
      speed,
      result: answer,
      step: draftStep,
      engine: engineVersion,
      version: lessonVersion,
      at: Date.now(),
    });
  }, [
    isolated,
    busy,
    stale,
    lesson,
    exampleId,
    source,
    mode,
    speed,
    answer,
    draftStep,
  ]);
  const line = nextLine(steps[index + 1]);
  const guide = step ? explain(step, language, limit !== Infinity) : null;

  const edit = useCallback(
    (code: string) => {
      cover();
      setMode("Experiment");
      setAnswer(null);
      setStale(false);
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
      if (active && !seed.manual) void prepare(seed.code);
    });
    return () => {
      active = false;
      job.current?.abort();
    };
  }, [prepare, seed]);
  useEffect(() => {
    if (!isolated && !inactive && finished && guided && !stale)
      complete(lesson);
  }, [isolated, inactive, finished, guided, lesson, stale]);
  useEffect(() => {
    const change = () =>
      setFullscreen(!!document.fullscreenElement?.contains(workspace.current));
    document.addEventListener("fullscreenchange", change);
    return () => document.removeEventListener("fullscreenchange", change);
  }, []);

  function resetCode(id: number) {
    if (
      !original &&
      (isolated || choice === id) &&
      !window.confirm(choice === id ? t.discard : t.switch)
    )
      return;
    const next = content.examples[id]!;
    const prior =
      isolated || choice === id
        ? undefined
        : history.drafts.find(
            (d) => d.lesson === lesson && d.example === next.id,
          );
    const code = prior?.source ?? next.source;
    const outdated = !!prior && !compatible(prior);
    const nextMode =
      outdated || code !== next.source
        ? "Experiment"
        : (prior?.mode ?? "Learn");
    edit(code);
    setBusy(!outdated);
    setSeed({ code, manual: outdated });
    setChoice(id);
    setMode(nextMode);
    setStale(outdated);
    setAnswer(nextMode === "Predict" ? (prior?.result ?? null) : null);
    player.restore(outdated ? 0 : (prior?.step ?? 0), prior?.speed ?? speed);
    setRevision((v) => v + 1);
  }
  function run() {
    if (busy) {
      job.current?.abort();
      setBusy(false);
      return;
    }
    seek(0);
    setStale(false);
    if (!source.trim()) return;
    void prepare(source).then((ok) => {
      if (ok) play();
    });
  }

  function changeDelay(code: string) {
    edit(code);
    player.restore(0, speed);
    setSeed({ code, manual: false });
    setRevision((value) => value + 1);
  }

  const codePanel = (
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
        fallback={<pre className="editor-loading">{example.source}</pre>}
      >
        <Editor
          key={example.id + revision}
          initial={seed.code}
          label={t.editor}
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
  );
  const statePanels = (
    <StatePanels language={language} step={step} limit={limit} />
  );
  const queuePanel = (topic.slug !== "call-stack" || steps.at(-1)?.loop) && (
    <Queues
      language={language}
      state={step?.loop}
      hideValues={limit !== Infinity}
    />
  );
  const guidance = (display.guide || error) && (
    <Guidance language={language} diagnostic={error}>
      {guide ? (
        <>
          <strong>
            {finished && guided && !isolated ? t.complete : guide[0]}
          </strong>
          <p>
            {step?.event.key === "start" && original
              ? content.goal[language]
              : guide[1]}{" "}
            {finished && !guided && !completed && !isolated ? t.finish : ""}
          </p>
        </>
      ) : (
        <strong>{busy ? t.loading : source.trim() ? t.edit : t.noCode}</strong>
      )}
    </Guidance>
  );
  const controls = <Controls player={player} language={language} />;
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
            <LessonTrail
              labName={javascriptLab.name}
              labUrl={lab}
              topic={topic}
            />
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
            <LessonSelector
              lessons={published}
              current={topic.key}
              language={language}
              onSelect={(key) => {
                if (original || window.confirm(t.switch)) classroom.select(key);
              }}
            />
          )}
          <ExampleSelector
            examples={content.examples}
            choice={choice}
            language={language}
            onSelect={resetCode}
          />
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
      {stale && (
        <p role="alert">
          {en
            ? "This draft uses a different lesson or engine version. Your code is intact. Choose Run to restart."
            : "Draft ka version alag hai. Code surakshit hai. Run se dobara shuru karo."}
        </p>
      )}
      <ModeSelector
        mode={mode}
        language={language}
        original={original}
        onChange={(name) => {
          cover();
          seek(0);
          setAnswer(null);
          setMode(name);
          if (!result && !busy) void prepare(example.source);
        }}
      />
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
            lesson={lesson}
            previous={answer}
            reveal={(_, attempt) => {
              cover();
              seek(0);
              setAnswer(attempt ?? null);
            }}
          />
        </div>
      )}
      {(mode !== "Predict" || revealed) && (
        <>
          {isolated ? (
            <>
              <div className="work-grid">
                {codePanel}
                {statePanels}
              </div>
              {queuePanel}
              {guidance}
              {controls}
            </>
          ) : (
            <VisualWorkspace
              language={language}
              lessons={lessonLinks[language]}
              current={lesson}
              completed={history.completed}
              step={player.index + 1}
              total={player.length}
              visualization={
                topic.slug === "event-loop" ? (
                  <EventLoopView
                    step={step}
                    previous={steps[index - 1]}
                    index={index}
                    speed={speed}
                    language={language}
                    comparison={
                      lesson === "js-zero-delay-timers"
                        ? {
                            choice,
                            select: resetCode,
                            source,
                            experiment: mode === "Experiment",
                            changeDelay,
                          }
                        : undefined
                    }
                  >
                    {statePanels}
                    {queuePanel}
                  </EventLoopView>
                ) : (
                  <>
                    {statePanels}
                    {queuePanel}
                  </>
                )
              }
              guidance={guidance}
              code={codePanel}
              controls={controls}
            />
          )}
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
      {!isolated && (
        <LessonActions
          key={example.id}
          language={language}
          lesson={lesson}
          example={example.id}
          playing={player.running}
          busy={busy}
          stale={stale}
        />
      )}
      {!isolated && (
        <Sharing
          key={example.id + revision + String(!!result)}
          en={en}
          id={lesson}
          example={example.id}
          edited={original ? undefined : source}
          valid={!!result?.ok && !busy && !!source.trim()}
        />
      )}
    </article>
  );
}

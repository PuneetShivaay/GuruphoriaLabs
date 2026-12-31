import { LearnerTools, useStartingPoint } from "./LearnerTools";
import { useLearnerPause } from "./classEntry";
import { ExperimentTools } from "./ExperimentTools";
import { useAutoRun } from "./useAutoRun";
import { SelfRating, ReviewPanel } from "./ReviewPanel";
import { useReview } from "./review";
import { batchPrediction } from "./predictions";
import { Link } from "react-router";
import "../../../features/learning/workbench.css";
import { useState, useCallback, useEffect } from "react";
import { Layers, Play, Undo2 } from "lucide-react";
import type { Language } from "../../../content";
import { VisualWorkspace } from "../../../features/learning/VisualWorkspace";
import { ModeSelector } from "../../../features/learning/LessonNavigation";
import type { LearningMode } from "../../../features/learning/options";
import { Guidance } from "../../../features/learning/Guidance";
import { learningLabels } from "../../../features/learning/labels";
import { Controls } from "../../../features/playback/Controls";
import { usePlayback } from "../../../features/playback/usePlayback";
import { runExample } from "../engine/client";
import { limits, type Result } from "../engine/model";
import {
  counterSource,
  counterResult,
  readFrame,
  explainFrame,
  type Strategy,
} from "./batching";
import { BatchDiagram } from "./BatchDiagram";
import "../../../features/prediction/prediction.css";
import "./batching.css";

import { LessonShell, LessonEditor, type Progress } from "./LessonShell";
import { outline } from "./foundations";
type Session = {
  source: string;
  index: number;
  calls: number;
  clicks: number;
  speed?: number;
  dirty: boolean;
  answers: number[];
  retrying?: boolean;
};

function newSession(strategy: Strategy, calls = 3): Session {
  return {
    source: counterSource(strategy, calls),
    index: 1,
    calls,
    clicks: 1,
    dirty: false,
    answers: [],
  };
}

export default function BatchingLesson({
  language,
  completed,
  finish,
}: Progress) {
  const start = useStartingPoint("5");
  const [mode, setMode] = useState<LearningMode>(start?.mode ?? "Learn");
  const [strategy, setStrategy] = useState<Strategy>(
    start?.variant === "mixed" || start?.variant === "functional"
      ? start.variant
      : "replacement",
  );
  const [saved, setSaved] = useState<Record<string, Session>>(() =>
    start?.item
      ? {
          [mode + strategy]: {
            ...start.item,
            calls: start.item.calls ?? 3,
            answers: [],
          },
        }
      : {},
  );
  const key = mode + strategy;
  const en = language === "en";
  return (
    <LessonShell
      variant={
        strategy === "replacement" ? 0 : strategy === "functional" ? 1 : 2
      }
      id="5"
      language={language}
      title={
        <>
          State updates <span>&amp; batching</span>
        </>
      }
      goal={
        en
          ? "One click, several updates. What does the button show?"
          : "Ek click, kai updates. Button par kya dikhega?"
      }
    >
      {" "}
      <LessonSession
        key={key}
        language={language}
        mode={mode}
        strategy={strategy}
        initial={saved[key] ?? newSession(strategy)}
        completed={completed}
        finish={finish}
        switchTo={(session, nextMode, nextStrategy) => {
          setSaved({ ...saved, [key]: session });
          setMode(nextMode);
          setStrategy(nextStrategy);
        }}
      />
      {mode === "Learn" && <ReviewPanel id="5" language={language} />}
    </LessonShell>
  );
}

function LessonSession({
  initial,
  mode,
  strategy,
  language,
  completed,
  finish,
  switchTo,
}: {
  initial: Session;
  mode: LearningMode;
  strategy: Strategy;
  language: Language;
  completed: string[];
  finish: () => void;
  switchTo: (session: Session, mode: LearningMode, strategy: Strategy) => void;
}) {
  const en = language === "en";
  const text = learningLabels[language];
  const [source, setSource] = useState(initial.source);
  const [editorRevision, setEditorRevision] = useState(0);
  const [calls, setCalls] = useState(initial.calls);
  const [clicks, setClicks] = useState(initial.clicks);
  const [answers, setAnswers] = useState(initial.answers);
  const [masked, setMasked] = useState(
    mode === "Predict" && (!initial.answers.length || !!initial.retrying),
  );
  const [result, setResult] = useState<Result>();
  const [job, setJob] = useState(
    initial.dirty ? null : { source: initial.source, clicks: initial.clicks },
  );
  const [busy, setBusy] = useState(!initial.dirty);
  useEffect(() => {
    if (!job) return;
    const controller = new AbortController();
    void runExample(
      { source: job.source, clicks: Array<number>(job.clicks).fill(0) },
      controller.signal,
    ).then((response) => {
      if (controller.signal.aborted) return;
      setResult(counterResult(response));
      setBusy(false);
    });
    return () => controller.abort();
  }, [job]);

  const trace = result?.ok ? result.trace : [];
  const player = usePlayback(trace.length, initial.index, 1600, initial?.speed);
  const inactive = useLearnerPause(player);
  const frame = trace.length ? readFrame(trace, player.index) : null;
  const final =
    mode === "Predict" && trace.length
      ? readFrame(trace, trace.length - 1)
      : null;
  const last = player.index === trace.length - 1;
  const original = source === counterSource(strategy, calls);
  useEffect(() => {
    if (
      !completed.includes("5") &&
      !inactive &&
      mode === "Learn" &&
      last &&
      strategy === "replacement" &&
      trace.length
    )
      finish();
  }, [inactive, completed, mode, last, strategy, trace.length, finish]);
  const edit = useCallback((value: string) => {
    setJob(null);
    setSource(value);
    setResult(undefined);
    setBusy(false);
  }, []);
  function run(
    code: string,
    numberOfClicks = 1,
    position = 1,
    autoplay = false,
  ) {
    setJob({ source: code, clicks: numberOfClicks });
    setClicks(numberOfClicks);
    setSource(code);

    setBusy(true);
    setResult(undefined);
    player.restore(position, player.speed, autoplay);
  }
  function selectCalls(count: number) {
    if (!original && !window.confirm(text.discard)) return;
    setCalls(count);
    setEditorRevision((previous) => previous + 1);
    run(counterSource(strategy, count));
  }
  function switchSession(nextMode: LearningMode, nextStrategy: Strategy) {
    switchTo(
      {
        source,
        index: player.index,
        speed: player.speed,
        calls,
        clicks,
        dirty: !job,
        answers,
        retrying: masked,
      },
      nextMode,
      nextStrategy,
    );
  }
  const diagnostic = result && !result.ok ? result.error : undefined;
  const explanation = frame ? explainFrame(frame, language) : null;
  const experiment = mode === "Experiment";
  const auto = useAutoRun(!inactive && experiment && !job, source, () =>
    run(source, clicks, 0),
  );
  const heading = en ? "Update queue" : "Update ki queue";
  const answer = answers.at(-1);
  const { record, attempts } = useReview();
  const history = attempts.filter((item) => item.id === "react-5-" + strategy);
  const correct = String(answer) === final?.display;

  const canClick =
    !!frame &&
    !player.running &&
    frame.event.phase === "commit" &&
    (!last || (mode !== "Predict" && clicks < limits.clicks));
  const error = diagnostic
    ? {
        ...diagnostic,
        message: en
          ? diagnostic.message
          : "App mein ek numeric count aur setCount wala button rakho. Code sudhaaro ya restore karo. " +
            diagnostic.message,
      }
    : undefined;
  return (
    <>
      <ModeSelector
        mode={mode}
        language={language}
        original
        onChange={(next) => switchSession(next, strategy)}
      />
      <LearnerTools
        current={{
          scope: "react:5:" + strategy,
          calls,
          clicks,
          source,
          mode,
          index: player.index,
          speed: player.speed,
          dirty: !job,
        }}
        language={language}
        inactive={inactive}
      />
      {experiment && (
        <ExperimentTools
          language={language}
          scope={"react:5:" + strategy}
          original={counterSource(strategy, calls)}
          settings={{ source, calls, clicks }}
          result={result}
          {...auto}
          restore={(saved) => {
            setCalls(saved.calls ?? calls);
            setEditorRevision((value) => value + 1);
            run(saved.source, saved.clicks, 0);
          }}
        />
      )}
      <VisualWorkspace
        language={language}
        lessons={outline}
        current="5"
        completed={completed}
        step={player.index + 1}
        total={masked ? 0 : trace.length}
        visualization={
          <section className="surface batch-stage">
            <div className="batch-toolbar">
              <strong>
                <Layers size={18} />
                {heading}
              </strong>
              <div className="batch-segment">
                {(["replacement", "functional", "mixed"] as const).map(
                  (name) => (
                    <button
                      key={name}
                      aria-pressed={strategy === name}
                      onClick={() => {
                        if (name !== strategy) switchSession(mode, name);
                      }}
                    >
                      {name === "mixed"
                        ? "Mixed"
                        : name === "functional"
                          ? "Functional"
                          : "Replacement"}
                    </button>
                  ),
                )}
              </div>
            </div>
            {experiment && (
              <div className="batch-toolbar">
                <strong>
                  {en ? "Updates per click" : "Ek click mein updates"}
                </strong>
                <div className="batch-segment">
                  {[2, 3, 4].map((n) => (
                    <button
                      key={n}
                      aria-pressed={calls === n && original}
                      onClick={() => selectCalls(n)}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {busy ? (
              <div className="batch-notice" role="status">
                {text.loading}
              </div>
            ) : !frame ? (
              <div className="batch-notice">
                {error ? text.error : text.edit}
                {!experiment && (
                  <button onClick={() => run(source)}>{text.run}</button>
                )}
              </div>
            ) : masked ? (
              <div className="batch-notice">
                <h2>
                  {en
                    ? "What will the button show after one click?"
                    : "Ek click ke baad button par kya dikhega?"}
                </h2>
                <div className="choices">
                  {[0, 1, 2, 3].map((n) => (
                    <button
                      key={n}
                      onClick={() => {
                        if (!final?.display) return;
                        record(batchPrediction(strategy, final.display, n));
                        setAnswers([...answers, n]);
                        setMasked(false);
                        player.seek(trace.length - 1);
                      }}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <BatchDiagram
                frame={frame}
                language={language}
                canClick={canClick}
                interact={() => {
                  if (last) {
                    run(source, clicks + 1, trace.length, true);
                  } else {
                    player.seek(player.index + 1);
                    player.play();
                  }
                }}
              />
            )}
          </section>
        }
        controls={!masked && <Controls player={player} language={language} />}
        guidance={
          <>
            {mode === "Predict" && !masked && final && (
              <div className="batch-feedback">
                <strong>
                  {correct
                    ? en
                      ? "Correct!"
                      : "Sahi!"
                    : (en ? "You chose " : "Tumne chuna ") + answer + ". "}
                  {en ? " Result: " : " Nateeja: "}
                  {final.display}
                </strong>
                <p>
                  {en ? "First try" : "Pehli baar"} ·{" "}
                  {history[0]?.difference === -1 ? "✓" : "✗"} ·{" "}
                  {en ? "Attempts" : "Koshish"} {history.length}
                </p>
                <button
                  onClick={() => {
                    player.seek(0);
                    player.play();
                  }}
                >
                  {en ? "Replay steps" : "Steps phir dekho"}
                </button>
                <p>
                  {strategy === "mixed"
                    ? en
                      ? "The middle replacement uses the original zero. The last updater adds one to the pending one."
                      : "Beech ka replacement zero padhta hai. Aakhri updater ek aur jodta hai."
                    : strategy === "replacement"
                      ? en
                        ? "All three calls read 0 and request 1."
                        : "Teeno calls 0 padhkar 1 maangti hain."
                      : en
                        ? "Each updater adds 1 to the last result."
                        : "Har updater pichhle result mein 1 jodta hai."}
                </p>
                <button
                  onClick={() => {
                    player.seek(1);
                    setMasked(true);
                  }}
                >
                  {en ? "Try again" : "Phir koshish karo"}
                </button>
              </div>
            )}
            <Guidance language={language} diagnostic={error}>
              {masked ? (
                <strong>
                  {en
                    ? "Read the code and choose a value."
                    : "Code padho aur ek value chuno."}
                </strong>
              ) : explanation ? (
                <>
                  <strong>{explanation[0]}</strong>
                  <p>{explanation[1]}</p>
                </>
              ) : busy ? (
                text.loading
              ) : (
                text.edit
              )}
            </Guidance>
            {frame && !masked && (
              <div className="batch-navigation">
                <button
                  disabled={!player.index}
                  onClick={() => player.seek(player.index - 1)}
                >
                  {text.previous}
                </button>
                <button
                  onClick={() =>
                    last ? player.play() : player.seek(player.index + 1)
                  }
                >
                  {last ? text.replay : text.next}
                </button>
              </div>
            )}
          </>
        }
        code={
          <section className="code-pane">
            <div className="file-bar">
              <b>JSX</b> App.jsx
              {experiment && (
                <>
                  <button
                    aria-label={text.restore}
                    disabled={original && clicks === 1}
                    onClick={() => selectCalls(calls)}
                  >
                    <Undo2 size={16} />
                  </button>
                  <button
                    className="run"
                    disabled={!source.trim()}
                    onClick={() => {
                      if (busy) {
                        auto.setAutomatic(false);
                        edit(source);
                        player.pause();
                      } else run(source, clicks, 0);
                    }}
                  >
                    <Play size={13} />
                    {busy ? text.cancel : text.run}
                  </button>
                </>
              )}
            </div>
            <LessonEditor
              key={language + editorRevision}
              initial={source}
              label={en ? "React example" : "React ka example"}
              readOnly={!experiment}
              invalid={!!error}
              line={
                masked ? undefined : (error?.at.line ?? frame?.event.at.line)
              }
              onEdit={edit}
            />
          </section>
        }
      />

      {!masked && (
        <div className="surface lesson-prompts">
          <p>
            {strategy === "replacement"
              ? en
                ? "Guided · Trace three requests from the same snapshot."
                : "Guide · Ek snapshot se teen requests dekho."
              : strategy === "functional"
                ? en
                  ? "Practice · Follow the pending value through each updater."
                  : "Practice · Har updater ki pending value dekho."
                : en
                  ? "Mistake · The middle call replaces pending work. Switch to Functional to fix it."
                  : "Galti · Beech ka call pending kaam replace karta hai. Functional se theek karo."}
          </p>
          <details>
            <summary>{en ? "Teacher prompt" : "Teacher ka sawaal"}</summary>
            {en
              ? "Pause before commit. Why does the button still show the previous count?"
              : "Commit se pehle roko. Button par purana count kyun hai?"}
          </details>
          <details>
            <summary>
              {en
                ? "Interview · When should you pass an updater?"
                : "Interview · Updater kab bhejna chahiye?"}
            </summary>
            {en
              ? "Use an updater when the next value depends on pending state. React processes the queue in order."
              : "Jab agli value pending state par ho tab updater bhejo. React queue ko kram mein padhta hai."}
            <SelfRating id="5" language={language} />
          </details>
        </div>
      )}
      <div className="batch-note">
        <span>
          {en
            ? "Teaching model · One counter, one state slot."
            : "Learning model · Ek counter, ek state slot."}
        </span>
        <button
          onClick={() =>
            switchSession(
              mode,
              strategy !== "functional" ? "functional" : "replacement",
            )
          }
        >
          {en ? "Compare with " : "Tulna karo · "}
          {strategy !== "functional" ? "Functional" : "Replacement"} →
        </button>
        <Link to={outline[5]!.url!}>Objects and arrays &rarr;</Link>
      </div>
    </>
  );
}

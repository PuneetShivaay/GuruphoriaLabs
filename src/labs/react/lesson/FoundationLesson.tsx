import { LearnerTools, useStartingPoint } from "./LearnerTools";
import { useLearnerPause } from "./classEntry";
import { ExperimentTools } from "./ExperimentTools";
import { useAutoRun } from "./useAutoRun";
import { SelfRating, ReviewPanel } from "./ReviewPanel";
import { useReview } from "./review";
import { PredictionInput } from "./PredictionInput";
import { prediction, evaluatePrediction } from "./predictions";
import type { Attempt } from "../../../features/prediction/scoring";
import { EffectDiagram } from "./EffectDiagram";
import { effectSnapshot } from "./effectLessons";
import { TemperatureInputs } from "./TemperatureInputs";
import { useCallback, useRef, useEffect, useState } from "react";
import { Link } from "react-router";
import { Layers, Play, Undo2 } from "lucide-react";
import { VisualWorkspace } from "../../../features/learning/VisualWorkspace";
import { ModeSelector } from "../../../features/learning/LessonNavigation";
import { Guidance } from "../../../features/learning/Guidance";
import type { LearningMode } from "../../../features/learning/options";
import { learningLabels } from "../../../features/learning/labels";
import { Controls } from "../../../features/playback/Controls";
import { usePlayback } from "../../../features/playback/usePlayback";
import { runExample } from "../engine/client";
import type { Result } from "../engine/model";
import { LessonShell, LessonEditor, type Progress } from "./LessonShell";
import type { Foundation } from "./examples";
import { outline } from "./foundations";
import { inspectFrame, screenText } from "./frames";
import { RenderDiagram } from "./RenderDiagram";

type Draft = {
  source: string;
  speed?: number;
  dirty: boolean;
  answer: Attempt | undefined;
  index: number;
};
type Variant = 0 | 1 | 2;
type Props = Progress & { lesson: Foundation };
export function FoundationLesson(props: Props) {
  const { lesson, language } = props;
  const start = useStartingPoint(lesson.id);
  const [mode, setMode] = useState<LearningMode>(start?.mode ?? "Learn");
  const [variant, setVariant] = useState<Variant>(
    start?.variant === "2" ? 2 : start?.variant === "1" ? 1 : 0,
  );
  const [saved, setSaved] = useState<Record<string, Draft>>(() =>
    start?.item
      ? { [mode + variant]: { ...start.item, answer: undefined } }
      : {},
  );
  const key = mode + variant;
  const next = outline[Number(lesson.id)];
  const en = language === "en";
  const [first, ...rest] = lesson.title.split(" ");
  return (
    <LessonShell
      variant={variant}
      id={lesson.id}
      language={language}
      title={
        <>
          {first} <span>{rest.join(" ")}</span>
        </>
      }
      goal={
        mode === "Predict"
          ? en
            ? "Read the code before revealing the result."
            : "Nateeja dekhne se pehle code padho."
          : lesson.goal[language]
      }
    >
      <Session
        key={key}
        {...props}
        mode={mode}
        variant={variant}
        initial={saved[key]}
        change={(draft, nextMode, nextExample) => {
          setSaved({ ...saved, [key]: draft });
          setMode(nextMode);
          setVariant(nextExample);
        }}
      />
      {mode === "Learn" && <ReviewPanel id={lesson.id} language={language} />}
      <div className="batch-note">
        <span>
          ~{lesson.minutes} min ·{" "}
          {en
            ? "Preview progress resets on reload. Drafts last until you leave this lesson."
            : "Reload par progress reset hogi. Draft sirf is lesson tak rahega."}
        </span>
        {next?.url && <Link to={next.url}>{next.title} →</Link>}
      </div>
    </LessonShell>
  );
}

function Session({
  lesson,
  language,
  completed,
  finish,
  mode,
  variant,
  initial,
  change,
}: Props & {
  mode: LearningMode;
  variant: Variant;
  initial: Draft | undefined;
  change: (draft: Draft, mode: LearningMode, index: Variant) => void;
}) {
  const example = lesson.examples[variant];
  const item = prediction(lesson.id, variant, example);
  const { record, attempts } = useReview();
  const history = attempts.filter((entry) => entry.id === item.id);
  const en = language === "en";
  const text = learningLabels[language];
  const experiment = mode === "Experiment";
  const [answer, setAnswer] = useState(initial?.answer);
  const masked = mode === "Predict" && !answer;
  const [source, setSource] = useState(initial?.source ?? example.source);
  const [revision, setRevision] = useState(0);
  const [job, setJob] = useState(initial?.dirty ? null : { source });
  const [result, setResult] = useState<Result>();
  useEffect(() => {
    if (!job) return;
    const controller = new AbortController();
    void runExample(
      {
        unmount: lesson.model === "timer",
        cart: lesson.model === "cart",
        source: job.source,
        clicks: Array<number>(lesson.clicks).fill(0),
      },
      controller.signal,
    ).then((response) => {
      if (!controller.signal.aborted) setResult(response);
    });
    return () => controller.abort();
  }, [job, lesson.clicks, lesson.model]);
  const busy = !!job && !result;
  const error = result && !result.ok ? result.error : undefined;
  const trace = result?.ok ? result.trace : [];
  const player = usePlayback(
    trace.length,
    initial?.index ?? 0,
    1600,
    initial?.speed,
  );
  const inactive = useLearnerPause(player);
  const singleClick = useRef(false);
  const frame = inspectFrame(trace, player.index, language);
  useEffect(() => {
    if (
      singleClick.current &&
      (!player.running || frame?.event.phase === "commit")
    ) {
      singleClick.current = false;
      player.pause();
    }
  }, [frame, player]);
  const last = player.index === trace.length - 1;
  const finalEffects = effectSnapshot(trace);
  const display =
    lesson.model === "timer"
      ? String(finalEffects.timers.length)
      : lesson.model === "title"
        ? finalEffects.title
        : result?.ok
          ? screenText(result.root)
          : "";
  useEffect(() => {
    if (
      last &&
      !inactive &&
      mode === "Learn" &&
      variant === 0 &&
      !completed.includes(lesson.id)
    )
      finish();
  }, [inactive, last, mode, variant, lesson.id, completed, finish]);
  const edit = useCallback((value: string) => {
    setSource(value);
    setJob(null);
    setResult(undefined);
  }, []);
  function run(code: string) {
    setSource(code);
    setResult(undefined);
    setJob({ source: code });
    player.restore(0, player.speed);
  }
  const auto = useAutoRun(!inactive && experiment && !job, source, () =>
    run(source),
  );
  function select(next: LearningMode, index: Variant) {
    change(
      { source, dirty: !job, index: player.index, speed: player.speed, answer },
      next,
      index,
    );
  }
  const question =
    item.prompt?.[language] ??
    (lesson.model === "timer"
      ? en
        ? "How many timers remain after unmount?"
        : "Unmount ke baad kitne timers bachenge?"
      : lesson.model === "title"
        ? en
          ? "What is the virtual title after one click and all effects?"
          : "Ek click aur effects ke baad virtual title kya hoga?"
        : lesson.clicks
          ? en
            ? lesson.clicks === 1
              ? "What appears after one click?"
              : "What appears after two clicks?"
            : lesson.clicks + " click ke baad kya dikhega?"
          : en
            ? "What appears on screen?"
            : "Screen par kya dikhega?");
  return (
    <>
      <ModeSelector
        mode={mode}
        language={language}
        original
        onChange={(next) => select(next, variant)}
      />
      <LearnerTools
        current={{
          scope: "react:" + lesson.id + ":" + variant,
          calls: null,
          clicks: lesson.clicks,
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
          scope={"react:" + lesson.id + ":" + variant}
          original={example.source}
          settings={{ source, calls: null, clicks: lesson.clicks }}
          cart={lesson.model === "cart"}
          unmount={lesson.model === "timer"}
          result={result}
          {...auto}
          restore={(saved) => {
            setRevision((value) => value + 1);
            run(saved.source);
          }}
        />
      )}
      <VisualWorkspace
        language={language}
        lessons={outline}
        current={lesson.id}
        completed={completed}
        step={player.index + 1}
        total={masked ? 0 : trace.length}
        visualization={
          <section className="surface batch-stage">
            <div className="batch-toolbar">
              <strong>
                <Layers size={18} />
                {en ? "Render flow" : "Render ka flow"}
              </strong>
              <div className="batch-segment">
                {([0, 1, 2] as const).map((i) => (
                  <button
                    key={i}
                    aria-pressed={variant === i}
                    onClick={() => select(mode, i)}
                  >
                    {
                      (en
                        ? ["Guided", "Practice", "Mistake"]
                        : ["Guide", "Practice", "Galti"])[i]
                    }
                  </button>
                ))}
              </div>
            </div>
            {!frame ? (
              <div className="batch-notice" role="status">
                {busy ? text.loading : error ? text.error : text.edit}
                {error && !experiment && (
                  <button onClick={() => run(source)}>{text.run}</button>
                )}
              </div>
            ) : masked ? (
              <div className="batch-notice">
                <h2>{question}</h2>
                <PredictionInput
                  item={item}
                  language={language}
                  submit={(selection) => {
                    const attempt = evaluatePrediction(item, selection);
                    record(attempt);
                    setAnswer(attempt);
                    player.seek(trace.length - 1);
                  }}
                />
              </div>
            ) : lesson.model === "title" || lesson.model === "timer" ? (
              <EffectDiagram
                frame={frame}
                language={language}
                timer={lesson.model === "timer"}
                click={
                  !player.running && trace[player.index + 1]?.phase === "event"
                    ? () => {
                        player.seek(player.index + 1);
                        player.play();
                      }
                    : undefined
                }
              />
            ) : (
              <RenderDiagram
                frame={frame}
                language={language}
                total={lesson.clicks}
                click={
                  !player.running && !last && frame.event.phase === "commit"
                    ? () => {
                        singleClick.current = true;
                        player.seek(player.index + 1);
                        player.play();
                      }
                    : undefined
                }
              />
            )}

            {frame && !masked && lesson.model === "cart" && (
              <p className="trace-detail">
                {en
                  ? "A = original reference · B = new reference. Edit quantities only (1–99)."
                  : "A = purana reference · B = naya reference. Sirf quantity badlo (1–99)."}
              </p>
            )}
            {frame && !masked && lesson.model === "renders" && (
              <p className="trace-detail">
                Score · {frame.renders} {en ? "renders" : "baar render"} ·{" "}
                {frame.skips} {en ? "memo skips" : "baar skip"}
              </p>
            )}
            {frame &&
              !masked &&
              last &&
              lesson.model === "temperature" &&
              /^C -?\d+(?:\.\d+)? F /.test(display) && (
                <TemperatureInputs
                  key={display}
                  initial={Number(display.split(" ")[1])}
                  language={language}
                />
              )}
          </section>
        }
        controls={!masked && <Controls language={language} player={player} />}
        guidance={
          <>
            <Guidance language={language} diagnostic={error}>
              {masked ? (
                <strong>{question}</strong>
              ) : frame ? (
                <>
                  <strong>
                    {player.index + 1} · {frame.event.phase.toUpperCase()}
                  </strong>
                  <p>{frame.explanation}</p>
                </>
              ) : busy ? (
                text.loading
              ) : (
                text.edit
              )}
            </Guidance>
            {frame && !masked && (
              <>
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
                {(answer || last) && !experiment && (
                  <div className="batch-feedback">
                    {answer && (
                      <>
                        <strong>
                          {answer.difference === -1
                            ? en
                              ? "Correct!"
                              : "Sahi!"
                            : (en ? "You chose " : "Tumne chuna ") +
                              answer.selection.join(" → ") +
                              ". "}{" "}
                          {item.kind === "single"
                            ? display
                            : item.answer.join(" → ")}
                        </strong>
                        <p>
                          {en ? "First try" : "Pehli baar"} ·{" "}
                          {history[0]?.difference === -1 ? "✓" : "✗"} ·{" "}
                          {en ? "Attempts" : "Koshish"} {history.length}
                        </p>
                        {answer.difference !== -1 && (
                          <p>
                            {en ? "First mismatch" : "Pehla fark"} ·{" "}
                            {answer.selection[answer.difference]} →{" "}
                            {item.answer[answer.difference]}
                          </p>
                        )}
                        <button
                          onClick={() => {
                            player.seek(0);
                            player.play();
                          }}
                        >
                          {en ? "Replay steps" : "Steps phir dekho"}
                        </button>
                        <button
                          onClick={() => {
                            setAnswer(undefined);
                            player.seek(0);
                          }}
                        >
                          {en ? "Try again" : "Phir karo"}
                        </button>
                      </>
                    )}
                    <p>
                      {item.kind === "order" && answer
                        ? en
                          ? "App returns Welcome. React calls Welcome before committing the heading."
                          : "App se Welcome milta hai. Heading commit karne se pehle React Welcome ko bulata hai."
                        : example.why[language]}
                    </p>
                    {variant === 2 && (
                      <>
                        <p>{lesson.fix[language]}</p>
                        <button onClick={() => select("Learn", 0)}>
                          {en ? "See corrected code" : "Sahi code dekho"}
                        </button>
                      </>
                    )}
                  </div>
                )}
              </>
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
                    title={text.restore}
                    onClick={() => {
                      if (
                        source !== example.source &&
                        !window.confirm(text.discard)
                      )
                        return;
                      setRevision((value) => value + 1);
                      run(example.source);
                    }}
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
                      } else run(source);
                    }}
                  >
                    <Play size={13} />
                    {busy ? text.cancel : text.run}
                  </button>
                </>
              )}
            </div>
            <LessonEditor
              key={language + revision}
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
          <details>
            <summary>{en ? "Teacher prompt" : "Teacher ka sawaal"}</summary>
            {lesson.teacher[language]}
          </details>
          <details>
            <summary>Interview · {lesson.interview[language]}</summary>
            {lesson.answer[language]}
            <SelfRating id={lesson.id} language={language} />
          </details>
        </div>
      )}
    </>
  );
}

import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import {
  Play,
  Pause,
  RotateCcw,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Terminal,
} from "lucide-react";
import { copy, type Language } from "../../content";
import type { Step } from "../../labs/javascript/engine/model";
import type { explain } from "../../labs/javascript/lesson/guide";
import { usePlayback } from "../playback/usePlayback";
import { featuredFor, featuredSlug, words } from "./catalogue";
import { Prediction } from "../prediction/Prediction";
import { questionFor } from "../../labs/javascript/lesson/questions";

const { topic, example } = featuredFor(featuredSlug);
const lines = example.source.split("\n");
function code(line: string) {
  return line
    .split(
      /(".*?"|\b(?:Promise|console|setTimeout|log|then|resolve)\b|=>|\d+)/g,
    )
    .map((token, i) => {
      const kind =
        token.startsWith('"') || /^\d/.test(token)
          ? "string"
          : token === "=>" || token === "Promise"
            ? "keyword"
            : /^(console|setTimeout|log|then|resolve)$/.test(token)
              ? "fn"
              : "";
      return (
        <span key={i} className={kind}>
          {token}
        </span>
      );
    });
}
export function Demo({ language }: { language: Language }) {
  const t = words[language];
  const [revealed, setRevealed] = useState(false);
  const [trace, setTrace] = useState<{
    steps: Step[];
    explain: typeof explain;
  }>();
  const steps = trace?.steps ?? [];
  const [error, setError] = useState(false);
  const panel = useRef<HTMLElement>(null);
  const { index, seek, play, pause, running } = usePlayback(
    steps.length,
    0,
    1450,
  );
  const current = steps[index];
  const last = index === steps.length - 1;
  const title = running ? t.pause : last ? t.again : index ? t.play : t.demo;
  useEffect(() => {
    if (!revealed || steps.length) return;
    const controller = new AbortController();
    async function load() {
      const [{ simulate }, { explain }] = await Promise.all([
        import("../../labs/javascript/engine/simulate"),
        import("../../labs/javascript/lesson/guide"),
      ]);
      const result = await simulate(example.source, controller.signal);
      if (controller.signal.aborted) return;
      if (!result.ok) {
        setError(true);
        return;
      }
      // Use the lesson's own snapshots, skipping intermediate interpreter steps.
      setTrace({
        explain,
        steps: result.steps.filter((s) =>
          [
            "start",
            "log",
            "queued",
            "pending",
            "scriptEnd",
            "microtask",
            "task",
            "finish",
          ].includes(s.event.key),
        ),
      });
    }
    load().catch(() => {
      if (!controller.signal.aborted) setError(true);
    });
    return () => controller.abort();
  }, [revealed, steps.length]);
  const toggle = running ? pause : play;
  const Icon = running ? Pause : last ? RotateCcw : Play;
  const focusLine =
    current &&
    current.event.key !== "finish" &&
    current.event.key !== "scriptEnd"
      ? current.source.start.line
      : 0;
  const hint = error
    ? t.error
    : !index || !current || !trace
      ? topic.content.goal[language]
      : last && topic.slug === "promises"
        ? language === "en"
          ? "After Start and End, the Promise microtask runs before the timer, even with a zero delay."
          : "Start aur End ke baad Promise ka microtask zero-delay timer se pehle chalta hai."
        : trace.explain(current, language)[1];
  return (
    <div className="hero">
      <div className="intro">
        <p className="badge">
          <span />
          {t.free}
        </p>
        <h1>
          {copy[language].intro.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </h1>
        <p className="lead">{t.about}</p>
        <div className="hero-actions">
          <button
            className="primary"
            disabled={revealed && !current}
            onClick={() => {
              if (revealed) toggle();
              const target = panel.current?.querySelector<HTMLButtonElement>(
                revealed ? ".demo-play" : ".choices button, .typed-lines input",
              );
              target?.focus({ preventScroll: true });
              panel.current?.scrollIntoView({ block: "nearest" });
            }}
          >
            <Icon size={16} fill={Icon === Play ? "currentColor" : "none"} />
            {title}
          </button>
          <Link to="/labs">
            {copy[language].labs}
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>
      <section
        className="demo-card"
        ref={panel}
        tabIndex={-1}
        aria-label={t.demoTitle}
      >
        <div className="demo-heading">
          <span className="demo-js">JS</span>
          <strong>{example.name[language]}</strong>
          <span>{t.demoTitle}</span>
        </div>
        <div className="demo-source" dir="ltr">
          {lines.map((line, i) => (
            <div className={focusLine === i + 1 ? "highlighted" : ""} key={i}>
              <span aria-hidden="true">{i + 1}</span>
              <code>{code(line)}</code>
            </div>
          ))}
        </div>
        {!error && (
          <Prediction
            lesson={topic.content.id}
            question={questionFor(example)}
            language={language}
            reveal={(show) => {
              seek(0);
              setRevealed(show);
              if (show) play();
            }}
          />
        )}
        {(revealed || error) && (
          <>
            <div className="demo-console">
              <Terminal size={16} />
              Console{" "}
              <div>
                {current?.output.length
                  ? current.output.map((row, i) => (
                      <code key={i}>{row.join(" ")}</code>
                    ))
                  : "—"}
              </div>
            </div>
            <div className="demo-bottom">
              <p role="status">{hint}</p>
              <div className="demo-controls">
                <button
                  aria-label={t.prev}
                  disabled={!index}
                  onClick={() => seek(index - 1)}
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  className="demo-play"
                  aria-label={running ? t.pause : last ? t.again : t.play}
                  disabled={!current}
                  onClick={toggle}
                >
                  <Icon size={16} />
                </button>
                <button
                  aria-label={t.next}
                  disabled={!current || last}
                  onClick={() => seek(index + 1)}
                >
                  <ChevronRight size={18} />
                </button>
                <span>{current ? `${index + 1} / ${steps.length}` : "…"}</span>
                <Link to={topic.url}>
                  {t.open}
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import type { Language } from "../../../content";
import { learningLabels } from "../../../features/learning/labels";
import { runExample } from "../engine/client";
import type { Result } from "../engine/model";
import { ExperimentLibrary } from "./ExperimentLibrary";
import { outcome, recoveryHint, type RunSettings } from "./experiments";
import "./experiment.css";

type Props = {
  language: Language;
  scope: string;
  original: string;
  settings: RunSettings;
  cart?: boolean;
  unmount?: boolean;
  result: Result | undefined;
  automatic: boolean;
  setAutomatic: (enabled: boolean) => void;
  restore: (run: RunSettings) => void;
};
export function ExperimentTools({
  language,
  scope,
  original,
  settings,
  result,
  automatic,
  setAutomatic,
  restore,
  cart = false,
  unmount = false,
}: Props) {
  const en = language === "en";
  const [compare, setCompare] = useState(false);
  const lastGood = useRef<RunSettings>(
    settings.calls !== null
      ? { ...settings, source: original, clicks: 1 }
      : { ...settings, source: original },
  );
  useEffect(() => {
    if (result?.ok) lastGood.current = settings;
  }, [result, settings]);
  function replace(run: RunSettings) {
    if (
      settings.source !== original &&
      settings.source !== run.source &&
      !window.confirm(learningLabels[language].discard)
    )
      return false;
    restore(run);
    return true;
  }
  return (
    <section
      className="surface experiment-tools"
      aria-label={en ? "Experiment tools" : "Experiment ke tools"}
    >
      <div className="experiment-bar">
        <label>
          <input
            type="checkbox"
            checked={automatic}
            onChange={(event) => setAutomatic(event.target.checked)}
          />
          {en ? "Auto-run" : "Apne aap chalao"}
        </label>
        <span>
          {automatic
            ? en
              ? "Runs after 600 ms of inactivity"
              : "600 ms rukne par chalega"
            : en
              ? "Use Run after editing"
              : "Edit ke baad Run dabao"}
        </span>
        <button aria-pressed={compare} onClick={() => setCompare(!compare)}>
          {compare
            ? en
              ? "Close comparison"
              : "Tulna band karo"
            : en
              ? "Compare with original"
              : "Original se milao"}
        </button>
      </div>
      {result && !result.ok && (
        <div className="experiment-bar">
          <span>{recoveryHint(result.error.kind, language)}</span>
          <button onClick={() => replace(lastGood.current)}>
            {en ? "Recover working code" : "Sahi code wapas lao"}
          </button>
        </div>
      )}
      {compare && (
        <Comparison
          key={original + ":" + settings.clicks}
          original={original}
          settings={settings}
          result={result}
          language={language}
          cart={cart}
          unmount={unmount}
        />
      )}
      <ExperimentLibrary
        scope={scope}
        language={language}
        settings={settings}
        open={replace}
      />
    </section>
  );
}

function Comparison({
  original,
  settings,
  result,
  language,
  cart = false,
  unmount = false,
}: Pick<
  Props,
  "original" | "settings" | "result" | "language" | "cart" | "unmount"
>) {
  const [baseline, setBaseline] = useState<Result>();
  const en = language === "en";
  const { clicks, source } = settings;
  useEffect(() => {
    const controller = new AbortController();
    void runExample(
      {
        source: original,
        cart,
        unmount,
        clicks: Array<number>(clicks).fill(0),
      },
      controller.signal,
    ).then((response) => {
      if (!controller.signal.aborted) setBaseline(response);
    });
    return () => controller.abort();
  }, [original, cart, unmount, clicks]);
  return (
    <div className="experiment-comparison">
      {[original, source].map((code, i) => {
        const run = i === 0 ? baseline : result;
        return (
          <div key={i}>
            <strong>
              {i === 0 ? (en ? "Original" : "Pehle") : en ? "Current" : "Abhi"}{" "}
              · {clicks} {en ? "clicks" : "click"}
            </strong>
            <p>
              {run
                ? outcome(run, language)
                : i === 0
                  ? learningLabels[language].loading
                  : en
                    ? "Waiting for run"
                    : "Run ka intezaar"}
            </p>
            <pre tabIndex={0}>{code}</pre>
          </div>
        );
      })}
    </div>
  );
}

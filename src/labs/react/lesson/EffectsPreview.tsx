import { useEffect, useState } from "react";
import { Timer, PanelsTopLeft, ArrowRight } from "lucide-react";
import type { Language } from "../../../content";
import { Controls } from "../../../features/playback/Controls";
import { usePlayback } from "../../../features/playback/usePlayback";
import { runExample } from "../engine/client";
import type { Result } from "../engine/model";
import {
  defaultOptions,
  describeEffect,
  effectsDemo,
  lifecycleSteps,
  type Options,
  type Dependency,
} from "./effectsDemo";
import "../../../features/learning/workbench.css";
import "./effects.css";

export default function EffectsPreview({ language }: { language: Language }) {
  const en = language === "en";
  const [options, setOptions] = useState(defaultOptions);
  const [result, setResult] = useState<Result>();
  const source = effectsDemo(options);
  useEffect(() => {
    const controller = new AbortController();
    void runExample(
      { source, clicks: [0, 1], unmount: true, strictEffects: options.strict },
      controller.signal,
    ).then((value) => {
      if (!controller.signal.aborted) setResult(value);
    });
    return () => controller.abort();
  }, [options, source]);
  const events = result?.ok ? lifecycleSteps(result.trace) : [];
  const player = usePlayback(events.length);
  const current = events[player.index];
  const lastRender =
    result?.ok && current
      ? result.trace
          .slice(0, result.trace.indexOf(current))
          .reverse()
          .find(
            (event) =>
              event.phase === "render" && event.snapshot.component === "/App",
          )
      : undefined;
  const snapshot = events
    .slice(0, player.index + 1)
    .reverse()
    .find((event) => "intervals" in event);
  const intervals =
    snapshot && "intervals" in snapshot ? snapshot.intervals : [];
  const done = current && player.index === events.length - 1;
  function change(update: Partial<Options>) {
    player.seek(0);
    setResult(undefined);
    setOptions({ ...options, ...update });
  }
  return (
    <article className="workbench effects-preview">
      <div className="trail">
        React Lab · {en ? "Engine preview" : "Engine demo"} · M19
      </div>
      <div className="heading">
        <h1>Effects &amp; cleanup</h1>
      </div>
      <p>
        {en
          ? "Mount Display, update its parent, change count from 0 to 1, then unmount."
          : "Display mount karo, parent update karo, count 0 se 1 karo, phir unmount karo."}
      </p>
      <div className="effect-options surface">
        <label>
          Dependencies{" "}
          <select
            value={options.dependency}
            onChange={(e) =>
              change({ dependency: e.target.value as Dependency })
            }
          >
            <option value="count">[count]</option>
            <option value="once">[]</option>
            <option value="always">{en ? "No list" : "Bina list"}</option>
          </select>
        </label>
        {(["cleanup", "memo", "strict"] as const).map((key) => (
          <label key={key}>
            <input
              type="checkbox"
              checked={options[key]}
              onChange={(e) => change({ [key]: e.target.checked })}
            />
            {
              { cleanup: "Cleanup", memo: "React.memo", strict: "Strict Mode" }[
                key
              ]
            }
          </label>
        ))}
      </div>
      <div className="effect-grid">
        <div>
          <section className="surface effect-scene">
            <div className="effect-path">
              {events.map((event, index) => (
                <button
                  key={index}
                  aria-current={player.index === index ? "step" : undefined}
                  onClick={() => player.seek(index)}
                >
                  <span>{index + 1}</span>
                  {event.phase}
                </button>
              ))}
            </div>
            {current && (
              <div className="effect-state">
                <div>
                  <PanelsTopLeft size={20} />
                  {en ? "Virtual title" : "Virtual title ka text"}
                  <b>
                    {snapshot && "title" in snapshot ? snapshot.title : "—"}
                  </b>
                </div>
                <ArrowRight size={22} aria-hidden="true" />
                <div>
                  <Timer size={20} />
                  {en ? "Active intervals" : "Chalu timers"}
                  <b>{intervals.length}</b>
                  <small>
                    {intervals
                      .map(
                        (timer) => "#" + timer.id + " · " + timer.delay + " ms",
                      )
                      .join(", ")}
                  </small>
                </div>
              </div>
            )}
            <div className="effect-explanation" role="status">
              {current ? (
                <>
                  <strong>
                    {player.index + 1} · {current.phase}{" "}
                    {"reason" in current && " · " + current.reason}
                  </strong>
                  {lastRender && lastRender.phase === "render" && (
                    <div className="effect-values">
                      <code>
                        count = {String(lastRender.snapshot.state.count)}
                      </code>
                      <code>
                        other = {String(lastRender.snapshot.state.other)}
                      </code>
                      {"dependencies" in current && (
                        <code>
                          {current.phase === "cleanup"
                            ? en
                              ? "Old deps"
                              : "Purani deps"
                            : "Deps"}{" "}
                          {current.dependencies === null
                            ? "—"
                            : JSON.stringify(current.dependencies)}
                        </code>
                      )}
                    </div>
                  )}
                  <p>{describeEffect(current, en)}</p>
                  {done && intervals.length > 0 && (
                    <b>
                      {en
                        ? "Missing cleanup. Virtual intervals remain active after unmount."
                        : "Cleanup nahi hai. Unmount ke baad bhi virtual timers chalu hain."}
                    </b>
                  )}
                </>
              ) : result && !result.ok ? (
                <>
                  <p>{result.error.message}</p>
                  <button onClick={() => change({})}>
                    {en ? "Retry" : "Phir chalao"}
                  </button>
                </>
              ) : en ? (
                "Preparing trace…"
              ) : (
                "Trace ban raha hai…"
              )}
            </div>
          </section>
          <Controls player={player} language={language} />
        </div>
        <section className="code-pane">
          <div className="file-bar">
            <b>JSX</b> Display.jsx
          </div>
          <pre tabIndex={0}>
            {source.split("\n").map((line, index) => (
              <span
                key={index}
                aria-current={
                  current?.at.line === index + 1 ? "step" : undefined
                }
              >
                {line + "\n"}
              </span>
            ))}
          </pre>
        </section>
      </div>
      <p>
        {en
          ? "Teaching model · Only effect and lifecycle events are shown. Strict Mode repeats mount effects only. Intervals are tracked without running callbacks or changing your tab title."
          : "Learning model · Sirf lifecycle aur effects dikhte hain. Strict Mode sirf mount effects dohraata hai. Timer callbacks nahi chalte aur tab ka title nahi badalta."}
      </p>
    </article>
  );
}

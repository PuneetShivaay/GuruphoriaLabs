import { ArrowRight, Clock, PanelTop } from "lucide-react";
import type { Language } from "../../../content";
import type { inspectFrame } from "./frames";
import type { EffectEvent } from "../engine/model";
function dependencies(event: EffectEvent | undefined, en: boolean) {
  if (!event) return "—";
  return event.dependencies === null
    ? en
      ? "No list"
      : "List nahi"
    : JSON.stringify(event.dependencies);
}
export function EffectDiagram({
  frame,
  timer,
  language,
  click,
}: {
  frame: NonNullable<ReturnType<typeof inspectFrame>>;
  timer: boolean;
  language: Language;
  click: (() => void) | undefined;
}) {
  const en = language === "en";
  const { current, previous, timers, title, unmounted } = frame.effects;
  const effect = "reason" in frame.event;
  return (
    <>
      <div className="batch-map render-flow">
        <div className="batch-column">
          <small>
            {unmounted ? "Unmount" : en ? "App state" : "App ki state"}
          </small>
          <div className="render-tile" data-active={!effect}>
            {unmounted ? (en ? "Removed" : "Hata diya") : frame.state}
            {!unmounted &&
              frame.updates.map((value, i) => <b key={i}>{value}</b>)}
          </div>
        </div>
        <ArrowRight />
        <div className="batch-column">
          <small>{en ? "Effect dependencies" : "Effect ki dependencies"}</small>
          <div className="render-tile" data-active={effect}>
            <span>
              {dependencies(previous, en)} → {dependencies(current, en)}
            </span>
            <b>{current?.phase ?? (en ? "Waiting" : "Ruko")}</b>
          </div>
        </div>
        <ArrowRight />
        <div className="batch-column">
          <small>
            {timer
              ? "Virtual timers"
              : en
                ? "Virtual tab title"
                : "Virtual tab ka title"}
          </small>
          <div
            className="render-tile"
            data-active={effect && frame.event.phase !== "skip"}
          >
            {timer ? (
              <>
                <Clock />
                <span>
                  {en ? "Active" : "Chalu"} · {timers.length}
                </span>
                {timers.map((item) => (
                  <b key={item.id}>
                    #{item.id} · {item.delay} ms
                  </b>
                ))}
              </>
            ) : (
              <>
                <PanelTop />
                <span>{title || "—"}</span>
              </>
            )}
          </div>
        </div>
      </div>
      <div className="batch-preview">
        <strong>{en ? "Committed screen" : "Screen par output"}</strong>
        {unmounted ? (
          <output>{en ? "Unmounted" : "Hata diya"}</output>
        ) : (
          <button disabled={!click} onClick={click}>
            {frame.display}
          </button>
        )}
      </div>
    </>
  );
}

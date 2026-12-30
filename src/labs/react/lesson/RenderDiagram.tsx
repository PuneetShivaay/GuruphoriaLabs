import { ArrowRight, Monitor, Workflow } from "lucide-react";
import type { Language } from "../../../content";
import { screenText, type inspectFrame } from "./frames";
import "./render-diagram.css";
export function RenderDiagram({
  frame,
  language,
  click,
  total,
}: {
  frame: NonNullable<ReturnType<typeof inspectFrame>>;
  language: Language;
  click: (() => void) | undefined;
  total: number;
}) {
  const en = language === "en";
  const { event, component, state, local, props, updates, display, root } =
    frame;
  const active =
    event.phase === "commit"
      ? 2
      : event.phase === "render" && !local && !props && !state
        ? 0
        : 1;
  return (
    <>
      <div className="batch-map render-flow">
        <div className="batch-column">
          <small>Component tree</small>
          <div className="render-tile" data-active={active === 0}>
            <Workflow />
            {component}
          </div>
        </div>
        <ArrowRight />
        <div className="batch-column">
          <small>
            {updates.length
              ? "Updates"
              : props
                ? "Props"
                : state
                  ? "Snapshot"
                  : "JSX"}
          </small>
          <div className="render-tile" data-active={active === 1}>
            {local && <span>{local}</span>}
            {props && <span>{props}</span>}
            {state && <span>{state}</span>}
            {!local && !props && !state && !updates.length && (
              <span>&lt;{component.split(" → ").at(-1)} /&gt;</span>
            )}
            {updates.map((update, i) => (
              <b key={i}>{update}</b>
            ))}
          </div>
        </div>
        <ArrowRight />
        <div className="batch-column">
          <small>Screen</small>
          <div className="render-tile" data-active={active === 2}>
            <Monitor />
            {root?.tag === "article"
              ? root.children.map((item, i) => (
                  <span key={i}>
                    {typeof item === "string" ? item : screenText(item)}
                  </span>
                ))
              : display}
          </div>
        </div>
      </div>
      <div className="batch-preview">
        <strong>
          {total
            ? "Clicks " + frame.clicks + " / " + total
            : en
              ? "Committed output"
              : "Screen par output"}
        </strong>
        {total ? (
          <button disabled={!click} onClick={click}>
            {root ? display : en ? "Waiting for commit" : "Commit ka intezaar"}
          </button>
        ) : (
          <output>{display}</output>
        )}
      </div>
    </>
  );
}

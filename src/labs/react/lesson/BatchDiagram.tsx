import { ArrowRight, GitFork, MousePointerClick } from "lucide-react";
import type { Frame } from "./batching";
import type { Language } from "../../../content";

function CounterTile({
  value,
  title,
  caption,
}: {
  value: string;
  title: string;
  caption: string;
}) {
  return (
    <div className="batch-column">
      <div className="tile-area">
        <span className="pedestal" />
        <strong className={value === "?" ? "waiting" : ""} key={value}>
          {value}
        </strong>
      </div>
      <b>{title}</b>
      <small>{caption}</small>
    </div>
  );
}
export function BatchDiagram({
  frame,
  language,
  interact,
  canClick,
}: {
  frame: Frame;
  language: Language;
  interact: () => void;
  canClick: boolean;
}) {
  const { event, snapshot, queue, applied, display, pending, clicks } = frame;
  const en = language === "en";
  const done = event.phase === "commit" || event.phase === "unchanged";
  const next =
    queue.length > 0 && queue.length === applied.length ? String(pending) : "?";
  const moving =
    event.phase === "queue"
      ? "adding"
      : event.phase === "apply"
        ? "applying"
        : "";
  return (
    <>
      <div className={"batch-map " + moving}>
        <CounterTile
          value={String(snapshot)}
          title="Snapshot"
          caption={"count = " + snapshot}
        />
        <ArrowRight aria-hidden="true" />
        <div className="batch-column">
          <div className="tile-area">
            <ol
              className="update-stack"
              aria-label={en ? "Queued updates" : "Queue ke updates"}
            >
              {queue.length === 0 && (
                <li className="empty-slot">{en ? "Empty" : "Khaali"}</li>
              )}
              {queue.map((update, i) => {
                const change = applied[i];
                return (
                  <li
                    key={i}
                    className={change ? "processed" : ""}
                    aria-current={
                      i ===
                      (event.phase === "queue"
                        ? queue.length - 1
                        : event.phase === "apply"
                          ? applied.length - 1
                          : -1)
                        ? "step"
                        : undefined
                    }
                  >
                    <span>{i + 1}</span>
                    {change
                      ? String(change.before) + " → " + change.after
                      : update.update === "functional"
                        ? en
                          ? "Updater fn"
                          : "Function"
                        : (en ? "Replace → " : "Set → ") + update.value}
                  </li>
                );
              })}
            </ol>
          </div>
          <b>Update queue</b>
          <small>
            {applied.length} / {queue.length} {en ? "applied" : "lag gaye"}
          </small>
        </div>
        <ArrowRight aria-hidden="true" />
        <CounterTile
          value={next}
          title={en ? "Next state" : "Agli state"}
          caption={
            next === "?"
              ? en
                ? "Waiting"
                : "Intezaar"
              : done
                ? en
                  ? "Settled"
                  : "Tay hai"
                : "count = " + next
          }
        />
      </div>
      <div className="batch-preview">
        <div>
          <strong>
            <GitFork size={16} /> App → button
          </strong>
          <small>
            {en ? "Committed preview" : "Screen par"} ·{" "}
            {en ? "Clicks" : "Click"} {clicks}
          </small>
        </div>
        <button
          onClick={interact}
          disabled={!canClick}
          aria-label={en ? "Click counter" : "Counter dabao"}
        >
          <MousePointerClick size={16} />
          <span>{display ?? "—"}</span>
        </button>
      </div>
      <details className="batch-tree">
        <summary>
          {en ? "Inspect component tree" : "Component tree dekho"}
        </summary>
        <div>
          <b>App</b> · useState · {en ? "Latest render" : "Aakhri render"} ·
          count = {String(frame.rendered)}
        </div>
        <div>
          ↳ <b>button</b> · {en ? "Committed text" : "Screen par"} ·{" "}
          {display ?? "—"}
        </div>
      </details>
    </>
  );
}

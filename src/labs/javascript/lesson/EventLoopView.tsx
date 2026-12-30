import { useEffect, useRef, useId, type ReactNode } from "react";
import { MonitorCog } from "lucide-react";
import type { Language } from "../../../content";
import type { Step } from "../engine/model";
import { timerSource, promiseSource } from "./lessons";
import "./event-loop-view.css";
// Paths use the same relative coordinates as the runtime panels.
const routes = {
  timer: "M177 96 Q177 90 194 90 H277 Q292 90 292 85",
  queued: "M439 42 H454 V245 H470",
  pending: "M565 86 V115",
  microtask: "M470 155 H409 Q389 155 375 174 H212",
  task: "M470 245 H402 Q340 245 340 174 H212",
  log: "M112 285 V310",
};
function movement(step: Step | undefined, previous: Step | undefined) {
  switch (step?.event.key) {
    case "timer":
    case "queued":
    case "task":
    case "microtask":
    case "log":
      return step.event.key;
    case "resume":
      return "microtask";
    case "pending":
    case "resolved":
    case "suspend":
      if (
        (step.loop?.microtasks.length ?? 0) >
        (previous?.loop?.microtasks.length ?? 0)
      )
        return "pending";
  }
}
function Flow({
  step,
  previous,
  index,
  speed,
}: {
  step: Step | undefined;
  previous: Step | undefined;
  index: number;
  speed: number;
}) {
  const arrow = useId();
  const token = useRef<SVGAnimateMotionElement>(null);
  const active = movement(step, previous);
  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      token.current?.beginElement();
  }, [index, active]);
  const color =
    active === "pending" || active === "microtask" ? "#008779" : "#0295d9";
  return (
    <>
      <svg
        className="flow-lines"
        viewBox="0 0 680 310"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <marker
            id={arrow}
            markerWidth="6"
            markerHeight="6"
            refX="5"
            refY="3"
            orient="auto"
          >
            <path d="M0 0L6 3 0 6Z" fill="var(--primary)" />
          </marker>
        </defs>
        {Object.entries(routes).map(([key, d]) => (
          <path
            key={key}
            d={d}
            fill="none"
            stroke="var(--primary)"
            opacity=".45"
            strokeWidth="2"
            strokeDasharray="5 5"
            markerEnd={"url(#" + arrow + ")"}
          />
        ))}
        {active && (
          <g key={index} data-transfer={active}>
            <path
              d={routes[active]}
              stroke={color}
              strokeWidth="3"
              strokeDasharray="6 4"
              fill="none"
            />
            <circle
              className="flow-token"
              r="6"
              fill={color}
              stroke="white"
              strokeWidth="1.5"
            >
              <animateMotion
                ref={token}
                begin="indefinite"
                path={routes[active]}
                dur={Math.min(1.2, 0.84 / speed) + "s"}
                fill="freeze"
              />
            </circle>
          </g>
        )}
      </svg>
      <div className="loop-hub">
        <svg
          key={index}
          className={active ? "turn" : undefined}
          viewBox="0 0 100 100"
          aria-hidden="true"
        >
          <circle
            cx="50"
            cy="50"
            r="46"
            stroke="var(--border)"
            strokeWidth="4"
            fill="none"
          />
          <path
            d="M6 37A46 46 0 0 1 94 37L82 29M94 37L96 23M94 63A46 46 0 0 1 6 63L18 71M6 63L4 77"
            stroke={color}
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Event
        <br />
        Loop
      </div>
    </>
  );
}
const delays = [0, 100, 500];
function delayedSource(source: string, delay: number) {
  return source.replace("}, 0);", "}, " + delay + ");");
}
export function EventLoopView({
  step,
  previous,
  index,
  speed,
  language,
  children,
  comparison,
}: {
  step: Step | undefined;
  previous: Step | undefined;
  index: number;
  speed: number;
  language: Language;
  children: ReactNode;
  comparison?:
    | {
        choice: number;
        select: (choice: number) => void;
        source: string;
        experiment: boolean;
        changeDelay: (code: string) => void;
      }
    | undefined;
}) {
  const en = language === "en";
  const preset =
    comparison?.choice === 0
      ? timerSource
      : comparison?.choice === 1
        ? promiseSource
        : undefined;
  const delay =
    preset &&
    delays.find((value) => delayedSource(preset, value) === comparison?.source);
  return (
    <section
      className="runtime surface"
      aria-label={en ? "Browser runtime" : "Browser ka runtime"}
    >
      <div className="runtime-bar">
        <strong>
          <MonitorCog size={18} />
          {en ? "Browser runtime" : "Browser ka runtime"}
        </strong>
        {comparison && (
          <div
            className="runtime-options"
            role="group"
            aria-label={en ? "Compare examples" : "Example compare karo"}
          >
            {[en ? "Timer only" : "Sirf timer", "+ Promise"].map(
              (label, choice) => (
                <button
                  key={choice}
                  aria-pressed={choice === comparison.choice}
                  onClick={() => {
                    if (choice !== comparison.choice) comparison.select(choice);
                  }}
                >
                  {label}
                </button>
              ),
            )}
          </div>
        )}
      </div>
      {comparison?.experiment && preset && delay !== undefined && (
        <div className="runtime-bar delay-bar">
          <strong>Timer delay</strong>
          <div
            className="runtime-options"
            role="group"
            aria-label="Timer delay"
          >
            {delays.map((value) => (
              <button
                key={value}
                aria-pressed={delay === value}
                onClick={() => {
                  if (delay !== value)
                    comparison.changeDelay(delayedSource(preset, value));
                }}
              >
                {value} ms
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="loop-map" data-event={step?.event.key}>
        <Flow step={step} previous={previous} index={index} speed={speed} />
        {children}
      </div>
    </section>
  );
}

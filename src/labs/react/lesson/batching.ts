import type { Language } from "../../../content";
import type { TraceEvent, Result } from "../engine/model";
import { failure } from "../engine/model";

import { outline } from "../catalogue";
export const batchingPath = outline[4]!.url;
export type Strategy = "replacement" | "functional" | "mixed";
export function counterSource(strategy: Strategy, calls = 3) {
  return [
    "function App() {",
    "  const [count, setCount] =",
    "    useState(0);",
    "  return (",
    "    <button onClick={() => {",
    ...Array.from({ length: calls }, (_, index) => {
      const replace =
        strategy === "replacement" || (strategy === "mixed" && index === 1);
      return replace
        ? "      setCount(count + 1);"
        : "      setCount(n => n + 1);";
    }),
    "    }}>",
    "      {count}",
    "    </button>",
    "  );",
    "}",
  ].join("\n");
}

// A single numeric state slot keeps each diagram label unambiguous.
// The preview displays text only, never learner markup or attributes.
export function counterResult(result: Result): Result {
  if (!result.ok) return result;
  for (const event of result.trace) {
    if (
      ["setup", "skip", "cleanup", "memo", "unmount"].includes(event.phase) ||
      (event.phase === "commit" &&
        (event.root.tag !== "button" ||
          event.root.click !== 0 ||
          event.root.children.some((child) => typeof child !== "string"))) ||
      ((event.phase === "event" || event.phase === "render") &&
        (typeof event.snapshot.state.count !== "number" ||
          Object.keys(event.snapshot.state).length !== 1 ||
          !event.snapshot.component.endsWith("/App"))) ||
      (event.phase === "apply" && typeof event.after !== "number")
    ) {
      return failure(
        "unsupported",
        "Keep one numeric count in App and return a button with text and an onClick handler.",
        event.at,
      );
    }
  }
  if (result.trace.at(-1)?.phase === "event")
    return failure(
      "interaction",
      "Add a setCount call to the button handler.",
      result.trace.at(-1)!.at,
    );
  return result;
}

export function readFrame(trace: TraceEvent[], index: number) {
  const visible = trace.slice(0, index + 1);
  const event = trace[index]!;
  const clicks = visible.filter((item) => item.phase === "event");
  const start = clicks.at(-1);
  const batch = start ? visible.slice(visible.lastIndexOf(start)) : [];
  const queue = batch.filter((item) => item.phase === "queue");
  const applied = batch.filter((item) => item.phase === "apply");
  const snapshot =
    start?.snapshot.state.count ??
    visible.find((item) => item.phase === "render")?.snapshot.state.count;
  const committed = visible.filter((item) => item.phase === "commit").at(-1);
  return {
    event,
    snapshot,
    rendered: visible.filter((item) => item.phase === "render").at(-1)?.snapshot
      .state.count,
    queue,
    applied,
    clicks: clicks.length,
    display: committed?.root.children.join(""),
    pending: applied.at(-1)?.after,
  };
}

export type Frame = ReturnType<typeof readFrame>;
export function explainFrame(frame: Frame, language: Language) {
  const { event, snapshot, clicks, queue, applied, display } = frame;
  const en = language === "en";
  switch (event.phase) {
    case "render":
      return clicks
        ? en
          ? [
              "Render again",
              "App reads " +
                event.snapshot.state.count +
                " and calculates the next button label. The screen still shows " +
                display +
                ".",
            ]
          : [
              "Dobara render",
              "App ko " +
                event.snapshot.state.count +
                " mila. Screen par abhi bhi " +
                display +
                " hai.",
            ]
        : en
          ? [
              "Start with a snapshot",
              "App reads the initial count of " +
                snapshot +
                ". Rendering calculates what the button should show.",
            ]
          : [
              "Pehla snapshot",
              "App ne count ki shuruaati value " +
                snapshot +
                " padhi. Render mein button ka label banta hai.",
            ];
    case "commit":
      return clicks
        ? en
          ? [
              "Commit the change",
              "The button now shows " +
                display +
                ". React grouped the updates from one click into one batch.",
            ]
          : [
              "Badlaav screen par",
              "Button ab " +
                display +
                " dikhata hai. React ne ek click ke updates ko ek batch mein rakha.",
            ]
        : en
          ? [
              "The button appears",
              "React commits the initial label to the screen. Click the preview or step forward.",
            ]
          : [
              "Button taiyaar hai",
              "Pehla label screen par hai. Button dabao ya agla step dekho.",
            ];
    case "event":
      return en
        ? [
            "One click, one snapshot",
            "The handler reads count as " +
              snapshot +
              " throughout this click.",
          ]
        : [
            "Ek click, ek snapshot",
            "Is click ke dauraan handler ko count hamesha " +
              snapshot +
              " hi dikhega.",
          ];
    case "queue":
      return event.update === "functional"
        ? en
          ? [
              "Queue a function",
              "Update " +
                queue.length +
                " will receive the latest pending value when React processes the queue.",
            ]
          : [
              "Function queue mein",
              "Update " + queue.length + " ko pichhle update ka result milega.",
            ]
        : en
          ? [
              "Queue a replacement",
              "Update " +
                queue.length +
                " requests " +
                event.value +
                ". The handler still reads " +
                snapshot +
                " from its snapshot.",
            ]
          : [
              "Nayi value queue mein",
              "Update " +
                queue.length +
                " ne " +
                event.value +
                " maanga. Handler ka snapshot abhi bhi " +
                snapshot +
                " hai.",
            ];
    case "apply":
      return en
        ? [
            "Apply update " + applied.length,
            "The pending value goes from " +
              event.before +
              " to " +
              event.after +
              ". The visible button stays the same until commit.",
          ]
        : [
            "Update " + applied.length + " lagao",
            "Pending value " +
              event.before +
              " se " +
              event.after +
              " hui. Commit tak button nahi badlega.",
          ];
    case "unchanged":
      return en
        ? [
            "Same value",
            "The final count equals the previous count. This model skips another commit.",
          ]
        : [
            "Wahi value",
            "Count nahi badla. Is model mein dobara commit nahi hota.",
          ];
  }
}

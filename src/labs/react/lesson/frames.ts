import { effectSnapshot } from "./effectLessons";
import type { PreviewElement } from "../engine/model";
export function screenText(root: PreviewElement): string {
  return root.children
    .map((child) => (typeof child === "string" ? child : screenText(child)))
    .join(root.tag === "article" ? " " : "")
    .trim();
}
import type { TraceEvent, Scalar } from "../engine/model";
import type { Language } from "../../../content";
function values(data: Record<string, Scalar>) {
  return Object.entries(data)
    .map(([name, value]) => name + " = " + String(value))
    .join(" · ");
}
export function inspectFrame(
  trace: TraceEvent[],
  index: number,
  language: Language,
) {
  const event = trace[index];
  if (!event) return;
  const en = language === "en";
  const seen = trace.slice(0, index + 1);
  const reverse = [...seen].reverse();
  const commit = reverse.find((item) => item.phase === "commit");
  const render = reverse.find((item) => item.phase === "render");
  const component =
    event.phase === "memo"
      ? event.component.split("/").filter(Boolean).join(" → ")
      : (render?.snapshot.component.split("/").filter(Boolean).join(" → ") ??
        "App");
  const state = render ? values(render.snapshot.state) : "";
  const local = render ? values(render.locals) : "";
  const props =
    event.phase === "memo" ? "memo" : render ? values(render.props) : "";
  const lastCommit = commit ? seen.indexOf(commit) : -1;
  const updates = seen
    .slice(lastCommit + 1)
    .flatMap((item) =>
      item.phase === "apply"
        ? [item.state + "  " + String(item.before) + " → " + String(item.after)]
        : item.phase === "queue"
          ? [
              item.state +
                " ← " +
                (item.update === "replace" ? String(item.value) : "fn"),
            ]
          : [],
    );
  let explanation: string;
  switch (event.phase) {
    case "memo":
      explanation = en
        ? "The props are unchanged. React.memo reuses the previous child output."
        : "Props wahi hain. React.memo pichhla child output reuse karta hai.";
      break;
    case "render":
      explanation =
        props && seen.some((item) => item.phase === "event")
          ? en
            ? "The parent rendered again. A regular child renders with it. A memoized child can skip equal props."
            : "Parent phir render hua. Memo wala child same props par skip kar sakta hai."
          : props
            ? en
              ? "The child reads its inputs from its parent."
              : "Child apne parent se inputs padhta hai."
            : state
              ? en
                ? "React supplies the saved state. Local variables are created again on every render."
                : "React saved state deta hai. Local variables har render mein dobara bante hain."
              : en
                ? "React calls the component to calculate its JSX. The screen stays as it was."
                : "React JSX ke liye component ko call karta hai. Screen abhi wahi hai.";
      break;
    case "commit":
      explanation = en
        ? "React applies the result to the screen."
        : "React naya result screen par dikhata hai.";
      break;
    case "event":
      explanation =
        (en
          ? "The click handler reads this render’s snapshot. "
          : "Click handler isi render ka snapshot padhta hai. ") +
        values(event.snapshot.state);
      break;
    case "queue":
      explanation = en
        ? "The setter queues an update. The handler still sees its original values."
        : "Setter update queue karta hai. Handler abhi bhi purani values padhta hai.";
      break;
    case "apply":
      explanation = en
        ? "React calculates the next state. The screen waits for a commit."
        : "React agli state nikalta hai. Screen commit tak rukti hai.";
      break;
    case "unchanged":
      if (render?.snapshot.state.cart === "A") {
        explanation = en
          ? "The object was mutated, but the cart reference is still A. The committed quantity stays stale."
          : "Object badla par cart reference A hi hai. Screen par purani quantity hai.";
        break;
      }
      explanation = en
        ? "The values are unchanged. No new commit is needed."
        : "Values wahi hain. Naya commit zaroori nahi hai.";
      break;
    case "setup":
      explanation =
        event.reason === "mount"
          ? en
            ? "The first commit is complete. React runs the effect with this render’s values."
            : "Pehla commit hua. React in values se effect chalata hai."
          : event.reason === "always"
            ? en
              ? "No dependency list was supplied. Run the effect after every committed render."
              : "List nahi di. Har committed render ke baad effect chalao."
            : en
              ? "The dependency changed. Setup uses the new value."
              : "Dependency badli. Setup nayi value leta hai.";
      break;
    case "skip":
      explanation = en
        ? "Dependencies match the last render. Keep the existing effect."
        : "Dependencies wahi hain. Pichhla effect rehne do.";
      break;
    case "cleanup":
      explanation =
        event.reason === "unmount"
          ? en
            ? "The component is gone. Release the last setup’s resources."
            : "Component hat gaya. Aakhri setup ke resources chhodo."
          : en
            ? "Clear the timer captured by the old setup before starting its replacement."
            : "Naya timer shuru karne se pehle purane setup ka timer hatao.";
      break;
    case "unmount":
      explanation = en
        ? "Remove the component. Only a registered cleanup can release its timer."
        : "Component hatao. Timer tabhi hatega jab cleanup diya ho.";
      break;
  }
  return {
    event,
    effects: effectSnapshot(seen),
    renders: seen.filter(
      (item) =>
        item.phase === "render" && item.snapshot.component.endsWith("/Score"),
    ).length,
    skips: seen.filter((item) => item.phase === "memo").length,
    component,
    state,
    local,
    props,
    updates,
    explanation,
    root: commit?.root,
    display: commit ? screenText(commit.root) : "—",
    clicks: seen.filter((item) => item.phase === "event").length,
  };
}

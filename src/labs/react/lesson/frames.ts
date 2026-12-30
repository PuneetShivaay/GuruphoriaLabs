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
    render?.snapshot.component.split("/").filter(Boolean).join(" → ") ?? "App";
  const state = render ? values(render.snapshot.state) : "";
  const local = render ? values(render.locals) : "";
  const props = render ? values(render.props) : "";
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
    case "render":
      explanation = props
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
      explanation = en
        ? "The values are unchanged. No new commit is needed."
        : "Values wahi hain. Naya commit zaroori nahi hai.";
      break;
    default:
      explanation = en
        ? "Explore lifecycle events in the effects preview."
        : "Lifecycle events effects preview mein dekho.";
  }
  return {
    event,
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

import { Timer, ListOrdered, Workflow, GitBranch, Clock3 } from "lucide-react";
import type { Language } from "../../../content";
import type { LoopState } from "../engine/model";
import { show } from "./guide";

export function Queues({
  state,
  language,
  hideValues = false,
}: {
  hideValues?: boolean;
  state: LoopState | undefined;
  language: Language;
}) {
  const hi = language === "hi-Latn";
  const panels = [
    {
      title: "Web APIs",
      icon: Timer,
      items: state?.timers.map(
        (t) =>
          `T${t.id} · ${t.eligible ? (hi ? "Taiyaar" : "Eligible") : t.due + " ms"}`,
      ),
    },
    {
      title: "Task queue",
      icon: ListOrdered,
      items: state?.tasks.map((id) => `T${id} callback`),
    },
    {
      title: "Microtasks",
      icon: Workflow,
      items: state?.microtasks.map(
        (m) => `P${m.from} → ${m.continuation ?? "P" + m.to}`,
      ),
    },
    {
      title: "Promises",
      icon: GitBranch,
      items: state?.promises.map(
        (p) =>
          `P${p.id} · ${p.state}${!hideValues && p.state === "fulfilled" ? " · " + show(p.value) : ""}`,
      ),
    },
  ];
  return (
    <section className="queue-board surface" aria-label="Event loop">
      <div className="clock">
        <Clock3 size={16} />
        {hi ? "Simulated samay" : "Simulated time"} <b>{state?.now ?? 0} ms</b>
      </div>
      {panels.map(({ title, icon: Icon, items }) => (
        <div key={title} className="lane" data-lane={title}>
          <strong>
            <Icon size={15} />
            {title}
            {items && items.length > 1 && (
              <small className="job-count">{items.length}</small>
            )}
          </strong>
          <div className="jobs" tabIndex={items?.length ? 0 : undefined}>
            {items?.length ? (
              items.map((item, i) => <code key={i}>{item}</code>)
            ) : (
              <span>{hi ? "Khaali" : "Empty"}</span>
            )}
          </div>
        </div>
      ))}
    </section>
  );
}

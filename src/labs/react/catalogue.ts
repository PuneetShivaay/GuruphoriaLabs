import type { ReactHistory } from "../../features/history/reactHistory";
export const outline: {
  id: string;
  title: string;
  group: string;
  url: string;
  minutes: number;
}[] = [
  {
    id: "1",
    group: "Fundamentals",
    title: "JSX and rendering",
    url: "/labs/react/fundamentals/jsx",
    minutes: 5,
  },
  {
    id: "2",
    group: "Fundamentals",
    title: "Props and component tree",
    url: "/labs/react/fundamentals/props",
    minutes: 6,
  },
  {
    id: "3",
    group: "State and events",
    title: "Variables and state",
    url: "/labs/react/state-and-events/variables",
    minutes: 6,
  },
  {
    id: "4",
    group: "State and events",
    title: "Events and snapshots",
    url: "/labs/react/state-and-events/snapshots",
    minutes: 7,
  },
  {
    id: "5",
    group: "State updates",
    title: "State updates & batching",
    url: "/labs/react/state-updates/batching",
    minutes: 10,
  },
  {
    id: "6",
    group: "State updates",
    title: "Objects and arrays",
    url: "/labs/react/state-updates/cart",
    minutes: 9,
  },
  {
    id: "7",
    group: "Rendering and communication",
    title: "Parent and child renders",
    url: "/labs/react/rendering/children",
    minutes: 8,
  },
  {
    id: "8",
    group: "Rendering and communication",
    title: "Lifting state",
    url: "/labs/react/rendering/temperature",
    minutes: 9,
  },
  {
    id: "9",
    title: "Dependencies",
    group: "Effects",
    url: "/labs/react/effects/dependencies",
    minutes: 9,
  },
  {
    id: "10",
    title: "Cleanup",
    group: "Effects",
    url: "/labs/react/effects/cleanup",
    minutes: 10,
  },
];
export const reactTopics = [...new Set(outline.map((l) => l.group))];
export function reactJourney(history: ReactHistory) {
  const unfinished = outline.filter((l) => !history.completed.includes(l.id));
  const draft = history.drafts
    .filter((d) => unfinished.some((l) => l.id === d.scope.split(":")[1]))
    .sort((a, b) => b.at - a.at)[0];
  const next =
    unfinished.find((l) => l.id === draft?.scope.split(":")[1]) ??
    unfinished[0] ??
    outline[0]!;
  return {
    next,
    draft,
    done: !unfinished.length,
    started: !!draft || history.completed.length > 0,
    url: next.url + (draft ? "?resume=" + draft.id : ""),
  };
}

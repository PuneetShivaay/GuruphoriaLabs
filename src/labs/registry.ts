import { Atom, BrainCircuit, type LucideIcon } from "lucide-react";
import type { Language } from "../content";

export type Capability =
  | "learn"
  | "predict"
  | "experiment"
  | "teacher"
  | "playback"
  | "progress"
  | "sharing"
  | "call-stack"
  | "event-loop"
  | "component-tree"
  | "state-queue"
  | "effects";

type Lab = { readonly id: string; readonly name: string } & (
  | {
      readonly status: "published";
      readonly capabilities: readonly Capability[];
    }
  | {
      readonly status: "upcoming";
      readonly icon: LucideIcon;
      readonly iconSize: number;
      readonly level: "beginner" | "intermediate";
      readonly concepts: readonly string[];
      readonly description: Readonly<Record<Language, string>>;
    }
);

// Catalogue metadata only. An announcement has no route or active capabilities.
export function registerLabs<const T extends readonly Lab[]>(entries: T) {
  const ids = new Set<string>();
  for (const entry of entries) {
    if (!/^[a-z][a-z0-9-]*$/.test(entry.id) || ids.has(entry.id))
      throw new Error("Invalid or duplicate lab ID: " + entry.id);
    ids.add(entry.id);
  }
  return entries;
}

export const javascriptLab = {
  id: "javascript",
  status: "published",
  name: "JavaScript Lab",
  capabilities: [
    "learn",
    "predict",
    "experiment",
    "teacher",
    "playback",
    "progress",
    "sharing",
    "call-stack",
    "event-loop",
  ],
} as const satisfies Lab;
export const reactLab = {
  id: "react",
  status: "published",
  capabilities: [
    "learn",
    "predict",
    "experiment",
    "teacher",
    "playback",
    "progress",
    "sharing",
    "component-tree",
    "state-queue",
    "effects",
  ],
  name: "React Lab",
  icon: Atom,
  iconSize: 31,
  level: "intermediate",
  concepts: ["JSX", "Props", "State", "Effects"],
  description: {
    en: "See how state changes trigger renders and update the page.",
    "hi-Latn":
      "Dekho kaise state badalne par React render karta hai aur page update hota hai.",
  },
} as const;
export const labs = registerLabs([
  javascriptLab,
  reactLab,
  {
    id: "ai",
    status: "upcoming",
    name: "AI Lab",
    icon: BrainCircuit,
    iconSize: 29,
    level: "beginner",
    concepts: ["Tokens", "Embeddings", "RAG"],
    description: {
      en: "Follow a question from tokens to retrieved context and an answer.",
      "hi-Latn":
        "Ek sawaal tokens se relevant context aur phir jawaab tak kaise pahunchta hai, samjho.",
    },
  },
]);
export const upcomingLabs = labs.filter((entry) => entry.status === "upcoming");
type PublishedLab = Extract<Lab, { status: "published" }>;
export const liveLabs: readonly PublishedLab[] = labs.filter(
  (entry) => entry.status === "published",
);
export function labPath(entry: PublishedLab) {
  return "/labs/" + entry.id;
}
export function supports(id: string, capability: Capability) {
  return liveLabs.some(
    (entry) => entry.id === id && entry.capabilities.includes(capability),
  );
}

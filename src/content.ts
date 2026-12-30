import { javascriptLab, labPath } from "./labs/registry";
import { Layers, RefreshCw, GitBranch, Clock3 } from "lucide-react";

export type Language = "en" | "hi-Latn";
export const english = {
  home: "Home",
  skip: "Skip to content",
  labs: "Explore Labs",
  progress: "My Progress",
  language: "Language",
  light: "Switch to light theme",
  dark: "Switch to dark theme",
  menu: "Menu",
  nav: "Main navigation",
  badge: "Free learning labs",
  intro: ["See it.", "Experiment with it.", "Understand it."],
  description:
    "Explore how JavaScript works, from the first function call to the last asynchronous task.",
  preview: "Open JavaScript Lab",
  guided: "Guided lesson",
  start: "Start lesson",
  completed: "Basic execution completed",
  path: "Learning path",
  overview: "Start with Call Stack, then explore timers and Promises.",
  developedBy: "Developed by",
  free: "Free for everyone. No sign-up required.",
  lesson: "Lesson preview",
  soon: "Interactive exercises are coming soon.",
  next: "Next topic",
  previous: "Previous topic",
  empty: "No lessons completed yet",
  local:
    "Guest progress stays in this browser profile on this site. It does not sync. Clearing site data removes it.",
  missing: "Page not found",
  back: "Return home",
  error: "This page could not load.",
  storage: "Preferences are temporary because browser storage is unavailable.",
  catalogue: "Preview the learning path and see what each topic covers.",
  topics: "topics",
};
export type Copy = typeof english;
export const copy: Record<Language, Copy> = {
  en: english,
  "hi-Latn": {
    home: "Home",
    skip: "Content par jaayein",
    labs: "Labs dekhein",
    progress: "Meri progress",
    language: "Bhasha",
    light: "Light theme lagayein",
    dark: "Dark theme lagayein",
    menu: "Menu",
    nav: "Main navigation",
    badge: "Free learning labs",
    intro: ["Dekho.", "Experiment karo.", "Samjho."],
    description:
      "Pehle function call se lekar aakhri asynchronous task tak, samjho ki JavaScript kaise kaam karti hai.",
    preview: "JavaScript Lab dekhein",
    guided: "Guided lesson",
    start: "Lesson shuru karein",
    completed: "Code ka execution poora hua",
    path: "Seekhne ka raasta",
    overview: "Call Stack se shuru karo, phir timers aur Promises samjho.",
    developedBy: "Developed by",
    free: "Sabke liye free. Sign-up ki zaroorat nahi.",
    lesson: "Lesson ki jhalak",
    soon: "Interactive exercises jald aayengi.",
    next: "Agla topic",
    previous: "Pichhla topic",
    empty: "Abhi koi lesson poora nahi hua",
    local:
      "Guest progress isi site aur browser profile mein rehti hai. Sync nahi hoti. Site data clear karne par mit jaayegi.",
    missing: "Page nahi mila",
    back: "Home par jaayein",
    error: "Page load nahi hua.",
    storage:
      "Browser storage available nahi hai. Preferences sirf abhi ke liye hain.",
    catalogue:
      "Learning path dekhein aur jaaniye ki har topic mein kya seekhenge.",
    topics: "topics",
  },
};
export const lab = labPath(javascriptLab);
export const topics = [
  {
    slug: "call-stack",
    name: "Call Stack",
    icon: Layers,
    lesson: "basic-execution",
    title: { en: "Basic execution", "hi-Latn": "Code ka execution" },
    question: {
      en: "When one function calls another, which one returns first?",
      "hi-Latn":
        "Jab ek function doosre ko call karta hai, toh pehle kaun return karta hai?",
    },
  },
  {
    slug: "event-loop",
    name: "Event Loop",
    icon: RefreshCw,
    lesson: "zero-delay-timers",
    title: { en: "Zero-delay timers", "hi-Latn": "Zero-delay timers" },
    question: {
      en: "Why does a timer with zero delay wait for the current script to finish?",
      "hi-Latn":
        "Zero delay ke baad bhi timer script khatam hone ka wait kyun karta hai?",
    },
  },
  {
    slug: "promises",
    name: "Promises",
    icon: GitBranch,
    lesson: "resolution",
    title: { en: "Promise resolution", "hi-Latn": "Promise resolution" },
    question: {
      en: "When does a handler run if its Promise is already fulfilled?",
      "hi-Latn":
        "Agar Promise pehle hi fulfill ho chuka hai toh handler kab chalega?",
    },
  },
  {
    slug: "async-await",
    name: "Async / Await",
    icon: Clock3,
    lesson: "async-functions",
    title: { en: "Async functions", "hi-Latn": "Async functions" },
    question: {
      en: "What keeps running when an async function pauses at await?",
      "hi-Latn":
        "Jab async function await par rukta hai toh kya chalta rehta hai?",
    },
  },
];
export function lessonPath(topic: (typeof topics)[number]) {
  return [lab, topic.slug, topic.lesson].join("/");
}

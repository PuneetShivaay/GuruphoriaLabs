import { units } from "../../labs/javascript/lesson/curriculum";
import { topics, lessonPath, type Language } from "../../content";
import { lessons } from "../../labs/javascript/lesson/lessons";

export type Visit = { id: string; step: number };
export const published = topics.flatMap((topic) => {
  const lesson = lessons[topic.slug];
  const first = lesson
    ? [{ ...topic, key: topic.slug, content: lesson, url: lessonPath(topic) }]
    : [];
  const rest = units
    .filter((u) => u.topic === topic.slug)
    .map(({ lesson, title, content }) => ({
      ...topic,
      lesson,
      title,
      content,
      key: lesson,
      url: lessonPath({ ...topic, lesson }),
    }));
  return topic.slug === "event-loop"
    ? [...rest, ...first]
    : [...first, ...rest];
});
export const minutes = published.reduce(
  (sum, topic) => sum + topic.content.minutes,
  0,
);

// Change this slug to feature another published lesson's guided example.
export const featuredSlug = "promises";
export function featuredFor(slug: string) {
  const topic = published.find((item) => item.key === slug);
  const example = topic?.content.examples.find((item) => item.required);
  if (!topic || !example)
    throw new Error("Choose a published lesson with a guided example.");
  return { topic, example };
}

export function journey(completed: string[], last?: Visit) {
  const unfinished = published.filter(
    (topic) => !completed.includes(topic.content.id),
  );
  const recent = unfinished.find((topic) => topic.content.id === last?.id);
  return {
    count: published.length - unfinished.length,
    started: !!last || completed.length > 0,
    done: unfinished.length === 0,
    next: recent ?? unfinished[0] ?? published[0]!,
    step: recent ? (last?.step ?? 0) : 0,
  };
}

export const upcoming = [
  {
    name: "React Lab",
    level: "intermediate",
    concepts: ["State", "Props", "Rendering"],
    description: {
      en: "See how state changes trigger renders and update the page.",
      "hi-Latn":
        "Dekho kaise state badalne par React render karta hai aur page update hota hai.",
    },
  },
  {
    name: "AI Lab",
    level: "beginner",
    concepts: ["Tokens", "Embeddings", "RAG"],
    description: {
      en: "Follow a question from tokens to retrieved context and an answer.",
      "hi-Latn":
        "Ek sawaal tokens se relevant context aur phir jawaab tak kaise pahunchta hai, samjho.",
    },
  },
] as const;
const en = {
  demo: "Try Interactive Demo",
  resume: "Continue Learning",
  pause: "Pause demo",
  play: "Play demo",
  again: "Replay demo",
  next: "Next step",
  prev: "Previous step",
  open: "Open full lesson",
  error: "The demo couldn’t load. Open the full lesson to try again.",
  demoTitle: "Interactive demo",
  about:
    "Predict the output, watch the code run step by step, then change it in the lab.",
  live: "Live",
  soon: "Coming soon",
  lessons: "lessons",
  finished: "completed",
  start: "Start Lab",
  continue: "Continue Lab",
  revisit: "Revisit Lab",
  path: "View learning path",
  beginner: "Beginner",
  intermediate: "Intermediate",
  js: "Trace function calls, timers and Promise handlers in the browser.",
  how: "How it works",
  steps: [
    ["Predict", "Read a short example and decide what you expect to see."],
    [
      "Watch",
      "Step through the code. See which function runs and which callbacks wait.",
    ],
    [
      "Experiment",
      "Change a value in the lesson and run it again. Did the result match your guess?",
    ],
  ],
  tour: "Quick tour",
  skip: "Skip",
  replay: "Show quick tour",
  goal: "Learn to explain why a callback runs after the current script, even with a zero delay.",
  before:
    "Helpful background: variables and functions. You can start with any topic.",
  choose: "Choose a topic",
  active: "Continue",
  startLesson: "Start first lesson",
  revisitLesson: "Revisit first lesson",
  progress: "Your progress",
  preview: "Preview",
  step: "Step",
  free: "Free · No sign-up required",
  guide:
    "Choose any topic below. In the lesson, press Next to follow the highlighted line, Previous to rewind, or Run to test your edits.",
  review: "All lessons completed",
};
export const words: Record<Language, typeof en> = {
  en,
  "hi-Latn": {
    demo: "Interactive demo dekhein",
    resume: "Seekhna jaari rakhein",
    pause: "Demo rokein",
    play: "Demo chalayein",
    again: "Phir chalayein",
    next: "Agla step",
    prev: "Pichhla step",
    open: "Poora lesson kholein",
    error: "Demo load nahi hua. Poora lesson kholkar phir try karo.",
    demoTitle: "Interactive demo",
    about:
      "Output ka andaaza lagao, code ko step by step chalte dekho aur phir lab mein khud badal kar dekho.",
    live: "Live",
    soon: "Jald aa raha hai",
    lessons: "lessons",
    finished: "poore hue",
    start: "Lab shuru karein",
    continue: "Lab jaari rakhein",
    revisit: "Phir dekhein",
    path: "Learning path dekhein",
    beginner: "Beginner",
    intermediate: "Intermediate",
    js: "Browser mein function calls, timers aur Promise handlers ko step by step samjho.",
    how: "Kaise kaam karta hai",
    steps: [
      ["Socho", "Code padho aur socho ki kya print hoga."],
      [
        "Dekho",
        "Har step par dekho kaunsa function chalta hai aur kaunsa callback wait karta hai.",
      ],
      [
        "Badal kar dekho",
        "Lesson mein ek value badlo aur phir run karo. Kya output tumhare andaaze se mila?",
      ],
    ],
    tour: "Chhota tour",
    skip: "Skip",
    replay: "Tour phir dekhein",
    goal: "Samjho ki zero delay ke baad bhi callback current script ke baad kyun chalta hai.",
    before:
      "Variables aur functions ki samajh helpful hai. Kisi bhi topic se shuru kar sakte ho.",
    choose: "Topic chunein",
    active: "Jaari rakhein",
    startLesson: "Pehla lesson shuru karein",
    revisitLesson: "Phir se shuru karein",
    progress: "Aapki progress",
    preview: "Jhalak",
    step: "Step",
    free: "Free · Sign-up ki zaroorat nahi",
    guide:
      "Neeche topic chuno. Lesson mein Agla se highlighted line dekho, Pichhla se wapas jao, ya code badal kar Run dabao.",
    review: "Saare lessons poore hue",
  },
};

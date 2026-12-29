import { units } from "./curriculum";
import { basic, type Example } from "./basic";
export const timerSource = `console.log("Start");

setTimeout(() => {
  console.log("Timer");
}, 0);

console.log("End");`;
export const promiseSource = timerSource.replace(
  'console.log("End");',
  `Promise.resolve().then(() => {
  console.log("Promise");
});

console.log("End");`,
);
const race: Example = {
  id: "promise-before-timer",
  name: { en: "Promise vs timer", "hi-Latn": "Promise vs timer" },
  required: true,
  source: promiseSource,
  expected: [["Start"], ["End"], ["Promise"], ["Timer"]],
};
export interface LessonContent {
  id: string;
  minutes: number;
  goal: Example["name"];
  completion: "finish";
  examples: readonly Example[];
}
export const lessons: Partial<Record<string, LessonContent>> = {
  ...Object.fromEntries(units.map((u) => [u.lesson, u.content])),
  "async-await": {
    id: "js-async-functions",
    minutes: 6,
    completion: "finish",
    goal: {
      en: "When load pauses at await, which line runs in the caller?",
      "hi-Latn":
        "Jab load await par rukta hai, caller ki kaunsi line chalti hai?",
    },
    examples: [
      {
        id: "await-resume",
        required: true,
        name: { en: "Pause and resume", "hi-Latn": "Rukna aur phir chalna" },
        source: `async function load() {
  console.log("Loading");
  const message = await Promise.resolve("Ready");
  console.log(message);
}

load();
console.log("Caller");`,
        expected: [["Loading"], ["Caller"], ["Ready"]],
      },
      {
        id: "await-chain",
        required: false,
        name: { en: "Await a chain", "hi-Latn": "Chain ka wait" },
        source: `async function total() {
  const price = await Promise.resolve(5).then(n => n * 2);
  return price + 1;
}

total().then(value => console.log(value));
setTimeout(() => console.log("Timer"), 0);
console.log("Start");`,
        expected: [["Start"], [11], ["Timer"]],
      },
    ],
  },
  "call-stack": basic,
  "event-loop": {
    id: "js-zero-delay-timers",
    minutes: 5,
    completion: "finish",
    goal: {
      en: "Watch the timer enter the task queue. Why does End print before Timer?",
      "hi-Latn":
        "Timer ko task queue mein jaate dekho. End pehle kyun print hota hai?",
    },
    examples: [
      {
        id: "timer",
        name: { en: "Zero delay", "hi-Latn": "Zero delay" },
        required: true,
        source: timerSource,
        expected: [["Start"], ["End"], ["Timer"]],
      },
      { ...race, required: false },
      {
        id: "deadlines",
        name: { en: "Two timers", "hi-Latn": "Do timers" },
        required: false,
        source: `setTimeout(() => console.log("Late"), 500);
setTimeout(() => console.log("Early"), 100);
console.log("Start");`,
        expected: [["Start"], ["Early"], ["Late"]],
      },
    ],
  },
  promises: {
    id: "js-promise-resolution",
    minutes: 6,
    completion: "finish",
    goal: {
      en: "Which runs first, the Promise handler or the timer callback?",
      "hi-Latn": "Pehle kaun chalega, Promise handler ya timer callback?",
    },
    examples: [
      race,
      {
        id: "chain",
        name: { en: "Chaining values", "hi-Latn": "Values ki chain" },
        required: false,
        source: `Promise.resolve(3)
  .then(n => n + 1)
  .then(n => n * 2)
  .then(n => console.log(n));

console.log("Start");`,
        expected: [["Start"], [8]],
      },
    ],
  },
};

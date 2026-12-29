import type { LessonContent } from "./lessons";

type Pair = [string, string];
const local = ([en, hi]: Pair) => ({ en, "hi-Latn": hi });
function unit(
  topic: string,
  lesson: string,
  minutes: number,
  names: Pair,
  goals: Pair,
  source: string,
  output: (string | number)[],
  explanation: Pair,
) {
  const title = local(names);
  const content: LessonContent = {
    id: "js-" + lesson,
    minutes,
    goal: local(goals),
    completion: "finish",
    examples: [
      {
        id: lesson,
        name: title,
        source,
        expected: output.map((value) => [value]),
        required: true,
        why: local(explanation),
      },
    ],
  };
  return { topic, lesson, title, content };
}

export const units = [
  unit(
    "call-stack",
    "nested-calls",
    4,
    ["Nested calls", "Nested calls"],
    [
      "Watch where the caller pauses during a nested call.",
      "Dekho inner ko call karte waqt outer kahaan rukta hai.",
    ],
    `function inner() {
  console.log("Inner");
}
function outer() {
  console.log("Outer");
  inner();
  console.log("Back");
}
outer();`,
    ["Outer", "Inner", "Back"],
    [
      "The inner frame must leave the stack before outer can print Back.",
      "Inner ka frame hatne ke baad hi outer Back print karta hai.",
    ],
  ),
  unit(
    "call-stack",
    "return-order",
    5,
    ["Return order", "Return ka order"],
    [
      "Follow a value back through two frames.",
      "Value ko do frames se waapas aate dekho.",
    ],
    `function double(n) {
  console.log("Double");
  return n * 2;
}
function total() {
  const value = double(5);
  console.log(value);
  return value + 1;
}
console.log(total());`,
    ["Double", 10, 11],
    [
      "double returns 10 to total. Only then can total add one and return 11.",
      "double se total ko 10 milta hai. Phir total ek jod kar 11 deta hai.",
    ],
  ),
  unit(
    "event-loop",
    "sync-and-async",
    4,
    ["Synchronous vs asynchronous work", "Sync aur async kaam"],
    [
      "Compare a direct call with a scheduled call.",
      "Direct aur scheduled call ko compare karo.",
    ],
    `function greet() {
  console.log("Hello");
}
setTimeout(() => {
  console.log("Later");
}, 50);
greet();
console.log("Done");`,
    ["Hello", "Done", "Later"],
    [
      "greet runs on this stack. The timer callback needs a later task.",
      "greet isi stack par chalta hai. Timer ka callback baad ke task mein chalega.",
    ],
  ),
  unit(
    "event-loop",
    "timeout",
    4,
    ["How setTimeout works", "setTimeout kaise chalta hai"],
    [
      "Change the delay and watch the virtual clock.",
      "Delay badlo aur virtual clock dekho.",
    ],
    `console.log("Book");
setTimeout(() => {
  console.log("Reminder");
}, 500);
console.log("Scheduled");`,
    ["Book", "Scheduled", "Reminder"],
    [
      "Scheduling returns immediately. The reminder becomes eligible after 500 ms.",
      "Schedule karte hi script aage badhti hai. Reminder 500 ms baad ready hota hai.",
    ],
  ),
  unit(
    "event-loop",
    "callback-scheduling",
    5,
    ["Callback scheduling", "Callbacks ka order"],
    [
      "Which callback becomes ready first?",
      "Kaunsa callback pehle ready hoga?",
    ],
    `setTimeout(() => {
  console.log("Slow");
}, 100);
setTimeout(() => {
  console.log("Fast");
}, 20);
console.log("Ready");`,
    ["Ready", "Fast", "Slow"],
    [
      "The second timer has the earlier deadline, so Fast prints before Slow.",
      "Doosre timer ki deadline pehle hai, isliye Fast pehle aata hai.",
    ],
  ),
  unit(
    "promises",
    "microtasks",
    5,
    ["Microtask order", "Microtasks ka order"],
    [
      "Trace a handler that queues another handler.",
      "Ek handler se doosra queue hote dekho.",
    ],
    `Promise.resolve().then(() => {
  console.log("A");
  Promise.resolve().then(() => {
    console.log("C");
  });
});
Promise.resolve().then(() => {
  console.log("B");
});`,
    ["A", "B", "C"],
    [
      "When A queues C, B is already waiting in the microtask queue.",
      "Jab A ne C ko queue kiya, B pehle se queue mein tha.",
    ],
  ),
  unit(
    "promises",
    "promise-vs-timer",
    5,
    ["Promises between timers", "Timers ke beech Promise"],
    [
      "Look for a microtask checkpoint between two tasks.",
      "Do tasks ke beech microtask checkpoint dekho.",
    ],
    `setTimeout(() => {
  console.log("First");
  Promise.resolve().then(() => {
    console.log("Update");
  });
}, 0);
setTimeout(() => {
  console.log("Second");
}, 0);`,
    ["First", "Update", "Second"],
    [
      "The loop drains microtasks after the first timer, before taking the second task.",
      "Pehle timer ke baad microtasks chalte hain, phir doosra timer.",
    ],
  ),
  unit(
    "promises",
    "chaining",
    6,
    ["Promise chaining", "Promise chain"],
    [
      "Track the value returned by each handler.",
      "Har handler ki return value dekho.",
    ],
    `Promise.resolve(4).then((n) => {
  console.log(n);
  return n + 2;
}).then((n) => {
  console.log(n * 3);
});
console.log("Queued");`,
    ["Queued", 4, 18],
    [
      "The script prints first. The first handler returns 6, which the next multiplies by 3.",
      "Script pehle print karti hai. Pehla handler 6 deta hai, doosra use 3 se guna karta hai.",
    ],
  ),
  unit(
    "async-await",
    "suspension",
    5,
    ["Suspension at await", "await par rukna"],
    [
      "Does awaiting a number pause the caller?",
      "Number par await se caller bhi rukta hai kya?",
    ],
    `async function read() {
  console.log("Read");
  const n = await 7;
  console.log(n);
}
read();
console.log("Caller");`,
    ["Read", "Caller", 7],
    [
      "Even for a number, await defers the rest of read. The caller continues immediately.",
      "Number par bhi await se read rukta hai. Caller turant aage badhta hai.",
    ],
  ),
  unit(
    "async-await",
    "continuations",
    6,
    ["Continuation order", "Resume hone ka order"],
    [
      "Follow two pauses in the same function.",
      "Ek hi function ke do pauses dekho.",
    ],
    `async function steps() {
  await Promise.resolve(1);
  console.log("One");
  await Promise.resolve(2);
  console.log("Two");
}
steps();
Promise.resolve().then(() => {
  console.log("Between");
});`,
    ["One", "Between", "Two"],
    [
      "The second await queues a new continuation behind the waiting handler.",
      "Doosra await naya continuation waiting handler ke peeche lagata hai.",
    ],
  ),
  unit(
    "async-await",
    "combined",
    7,
    ["Putting it all together", "Sab ek saath"],
    [
      "Trace a script, an await, a handler and a timer.",
      "Script, await, handler aur timer ka order dekho.",
    ],
    `async function load() {
  const n = await Promise.resolve(8);
  console.log(n);
  return n + 1;
}
setTimeout(() => {
  console.log("Timer");
}, 0);
load().then((value) => {
  console.log(value);
});
console.log("Script");`,
    ["Script", 8, 9, "Timer"],
    [
      "load resumes and returns 9. Its handler runs before the timer task.",
      "load resume hokar 9 deta hai. Uska handler timer task se pehle chalta hai.",
    ],
  ),
];

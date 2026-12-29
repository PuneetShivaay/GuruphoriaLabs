import type { Language } from "../../../content";
import type { Step, Value } from "../engine/model";

export const labels = {
  en: {
    previous: "Previous",
    next: "Next",
    reset: "Reset",
    play: "Play",
    pause: "Pause",
    replay: "Replay",
    speed: "Playback speed",
    timeline: "Timeline",
    step: "Step",
    run: "Run",
    restore: "Restore code",
    discard: "Discard your edits and restore the original code?",
    switch: "Switch examples and discard your edits?",
    example: "Example",
    line: "Line",
    column: "column",
    active: "Active",
    waiting: "Waiting",
    empty: "Stack is empty",
    output: "Output appears here as the code runs.",
    edit: "Run your changes to generate a new trace.",
    loading: "Preparing steps…",
    complete: "Lesson complete",
    done: "Example complete",
    finish: "Finish the original guided example to complete the lesson.",
    full: "Fullscreen",
    exit: "Exit fullscreen",
    editor: "JavaScript editor",
    required: "Guided",
    optional: "Practice",
    cancel: "Cancel",
    ending: "Next · Remove the script frame",
    error: "Check your code",
    noCode: "Add a statement before running.",
    instruction: "Next line",
    time: "min",
  },
  "hi-Latn": {
    previous: "Pichhla",
    next: "Agla",
    reset: "Reset",
    play: "Chalao",
    pause: "Roko",
    replay: "Phir chalao",
    speed: "Playback ki speed",
    timeline: "Timeline",
    step: "Step",
    run: "Run",
    restore: "Code wapas laayein",
    discard: "Apne changes hata kar original code wapas laayein?",
    switch: "Changes hata kar doosra example kholein?",
    example: "Example",
    line: "Line",
    column: "column",
    active: "Active",
    waiting: "Ruka hua",
    empty: "Stack khaali hai",
    output: "Code chalne par output yahan dikhega.",
    edit: "Naye steps dekhne ke liye code run karo.",
    loading: "Steps taiyaar ho rahe hain…",
    complete: "Lesson poora hua",
    done: "Example poora hua",
    finish: "Lesson poora karne ke liye original guided example finish karo.",
    full: "Fullscreen",
    exit: "Fullscreen se bahar",
    editor: "JavaScript editor",
    required: "Guided",
    optional: "Practice",
    cancel: "Cancel",
    ending: "Agla step · Script ka frame hatega",
    error: "Code check karo",
    noCode: "Run karne se pehle ek statement likho.",
    instruction: "Agli line",
    time: "min",
  },
};
export function show(value: Value) {
  if (typeof value === "object") return "P" + value.promiseId;
  return typeof value === "string" ? JSON.stringify(value) : String(value);
}

export function nextLine(step?: Step) {
  if (!step || ["finish", "advance", "scriptEnd"].includes(step.event.key))
    return;
  return step.event.key === "return" && step.event.value === undefined
    ? step.source.end.line
    : step.source.start.line;
}
export function explain(step: Step, language: Language, hideValues = false) {
  const e = step.event;
  const hi = language !== "en";
  const caller = step.stack.at(-1)?.name;
  switch (e.key) {
    case "suspend":
      return hi
        ? [
            `${e.name} await par ruka`,
            `P${e.id} ka result microtask mein milega. ${caller ? caller + " ab aage chalega." : "Ab stack khaali hai."}`,
          ]
        : [
            `${e.name} pauses at await`,
            `A microtask will deliver the result of P${e.id}. ${caller ? caller + " continues now." : "The stack is now empty."}`,
          ];
    case "resume":
      return hi
        ? [
            `${e.name} phir chala`,
            `P${e.id} fulfill ho gaya. Microtask wahi frame aur uske locals wapas laata hai.`,
          ]
        : [
            `${e.name} resumes`,
            `P${e.id} is fulfilled. Its microtask restores the same frame and local variables.`,
          ];
    case "timer":
      return hi
        ? [
            `Timer T${e.id} register hua`,
            "Delay khatam hone par callback queue mein aa sakta hai.",
          ]
        : [
            `Timer T${e.id} registered`,
            "The delay sets the earliest time the callback can be queued.",
          ];
    case "eligible":
      return hi
        ? [
            `T${e.id} ka delay poora hua`,
            "Callback ab queue mein ja sakta hai. Abhi run nahi hua.",
          ]
        : [
            `T${e.id} is eligible`,
            "The delay has elapsed. The callback can now join the task queue.",
          ];
    case "queued":
      return hi
        ? [
            `T${e.id} task queue mein hai`,
            "Pehle current code aur saare microtasks khatam honge.",
          ]
        : [
            `T${e.id} is queued`,
            "The callback waits for the current work and all microtasks to finish.",
          ];
    case "task":
      return hi
        ? [
            `T${e.id} ka turn aaya`,
            "Microtask queue khaali hai. Ab timer callback chalega.",
          ]
        : [
            `Timer T${e.id} selected`,
            "No microtasks remain. The timer callback can enter the stack.",
          ];
    case "advance":
      return hi
        ? [
            "Simulated time aage badha",
            "Koi task ready nahi tha, isliye clock agle timer tak pahunchi.",
          ]
        : [
            "Simulated time advanced",
            "No work was ready. The clock moved to the next timer deadline.",
          ];
    case "scriptEnd":
      return hi
        ? [
            "Script khatam hui",
            "Ab pehle microtasks chalenge, phir ready timer tasks.",
          ]
        : [
            "The script leaves the stack",
            "The event loop drains microtasks before selecting a timer task.",
          ];
    case "resolved":
      return hi
        ? [
            `P${e.id} fulfill hua`,
            "Is Promise ke registered handlers microtask queue mein jaate hain.",
          ]
        : [
            `P${e.id} is fulfilled`,
            "Any handlers waiting on this Promise join the microtask queue.",
          ];
    case "pending":
      return hi
        ? [
            `P${e.id} pending hai`,
            "Pichhla Promise fulfill hone par .then handler microtask queue mein jaata hai.",
          ]
        : [
            `.then creates P${e.id}`,
            "The handler queues as a microtask when its input Promise is fulfilled. Its return value will fulfill the new Promise.",
          ];
    case "microtask":
      return hi
        ? [
            `P${e.id} ka handler chuna gaya`,
            "Timer se pehle queue ka pehla microtask chalega.",
          ]
        : [
            `Running the handler for P${e.id}`,
            "The oldest queued microtask runs before the next timer task.",
          ];
    case "start":
      return hi
        ? [
            "Script shuru hui",
            "Pehle function definitions taiyaar hoti hain. Function ka code tab chalega jab usse call karenge.",
          ]
        : [
            "Start with the script",
            "Function declarations are ready. Their bodies run only when called.",
          ];
    case "call":
      if (step.stack.length === 1)
        return hi
          ? [
              `${e.name} stack par aaya`,
              "Queue se chuna gaya callback ab chalega.",
            ]
          : [
              `${e.name} enters the stack`,
              "The selected callback now runs with its own frame.",
            ];
      return hi
        ? [
            `${e.name}() stack par aaya`,
            "Naya frame sabse upar hai. Caller ab iske return hone ka wait karega.",
          ]
        : [
            `${e.name}() joins the stack`,
            "The new frame runs first. Its caller waits underneath until this function returns.",
          ];
    case "return":
      if (hideValues)
        return hi
          ? [`${e.name} ka kaam poora hua`, "Iska frame stack se hat gaya."]
          : [`${e.name} returned`, "Its frame leaves the stack."];
      if (!caller)
        return hi
          ? [
              `${e.name} ne ${show(e.value)} return kiya`,
              "Callback ka frame hat gaya.",
            ]
          : [
              `${e.name} returned ${show(e.value)}`,
              "The callback leaves the stack. Its work is complete.",
            ];
      return hi
        ? [
            `${e.name}() ne ${show(e.value)} return kiya`,
            `Iska frame hat gaya. Ab ${caller} aage chalega.`,
          ]
        : [
            `${e.name}() returned ${show(e.value)}`,
            `Its frame leaves the stack. Control goes back to ${caller}.`,
          ];
    case "bind":
      if (hideValues)
        return hi
          ? [`${e.name} mein value store hui`, "Stack ki depth wahi hai."]
          : [`${e.name} receives a value`, "Stack depth stays the same."];
      return hi
        ? [
            `${e.name} = ${show(e.value)}`,
            "Expression ki value ab variable mein hai. Stack ki depth wahi hai.",
          ]
        : [
            `${e.name} = ${show(e.value)}`,
            "The expression’s result is stored in the variable. The stack depth stays the same.",
          ];
    case "evaluate":
      return hi
        ? [
            `Line ${step.source.start.line} par pahunche`,
            "Is statement ko poora karne ke liye pehle iske andar ke expressions evaluate honge.",
          ]
        : [
            `Read line ${step.source.start.line}`,
            "JavaScript evaluates the expressions in this statement before it can finish.",
          ];
    case "log":
      return hi
        ? [
            "Console mein output aaya",
            "console.log ne values print ki. Current frame abhi stack par hai.",
          ]
        : [
            "Output reaches the console",
            "console.log prints the values. The current frame is still on the stack.",
          ];
    case "finish":
      if (step.loop)
        return hi
          ? [
              "Execution poora hua",
              "Stack aur dono queues khaali hain. Koi timer baaki nahi hai.",
            ]
          : [
              "Execution complete",
              "The stack and both queues are empty. No timers remain.",
            ];
      return hi
        ? [
            "Script khatam hui",
            "Script ka frame bhi hat gaya. Ab call stack khaali hai.",
          ]
        : [
            "The script has finished",
            "The script frame leaves last. The call stack is now empty.",
          ];
  }
}

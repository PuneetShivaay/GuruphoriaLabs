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
    finish: "Finish the original nested calls example to complete the lesson.",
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
    finish:
      "Lesson poora karne ke liye original nested calls example finish karo.",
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
  return typeof value === "string" ? JSON.stringify(value) : String(value);
}

export function nextLine(step?: Step) {
  if (!step || step.event.key === "finish") return;
  return step.event.key === "return" && step.event.value === undefined
    ? step.source.end.line
    : step.source.start.line;
}
export function explain(step: Step, language: Language) {
  const e = step.event;
  const hi = language !== "en";
  const caller = step.stack.at(-1)?.name;
  switch (e.key) {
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

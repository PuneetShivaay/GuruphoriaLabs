import type { Example } from "./basic";
import type { Question } from "../../../features/prediction/scoring";

const hints: Record<string, [string, string]> = {
  "await-resume": [
    "load prints Loading immediately. Even with a fulfilled Promise, await yields to the caller. A microtask resumes load to print Ready.",
    "load turant Loading print karta hai. Promise fulfill ho chuka hai, phir bhi await par caller ko control milta hai. Microtask mein load phir chalta hai aur Ready print karta hai.",
  ],
  "await-chain": [
    "Start prints first. The handler doubles 5, then total resumes and adds 1. The result prints before the timer.",
    "Pehle Start print hota hai. Handler 5 ko double karta hai, phir total 1 jodta hai. Timer se pehle result print hota hai.",
  ],
  greeting: [
    "greet returns the greeting to welcome, which logs it once.",
    "greet se greeting welcome ko milti hai. welcome use ek baar log karta hai.",
  ],
  price: [
    "double returns 100, then total adds 20.",
    "double se 100 milta hai, phir total 20 jodta hai.",
  ],
  timer: [
    "Start and End run synchronously. The timer waits for the script to finish.",
    "Start aur End synchronous hain. Timer script khatam hone ke baad chalta hai.",
  ],
  "promise-before-timer": [
    "Start and End run first. The Promise microtask runs before the timer, even at zero delay.",
    "Pehle Start aur End chalte hain. Zero delay par bhi Promise ka microtask timer se pehle chalta hai.",
  ],
  deadlines: [
    "Start runs immediately. The 100 ms timer becomes ready before the 500 ms timer.",
    "Start turant chalta hai. 100 ms ka timer 500 ms waale se pehle ready hota hai.",
  ],
  chain: [
    "Start prints synchronously. The handlers add 1 to 3, then double 4 to get 8.",
    "Start turant print hota hai. Handlers 3 mein 1 jodte hain, phir 4 ko double karke 8 banate hain.",
  ],
};
export function questionFor(example: Example): Question {
  const answer = example.expected.map((row) => row.join(" "));
  const options =
    example.id === "price"
      ? ["70", "120", "140"]
      : example.id === "greeting"
        ? ["Hello, name!", "Hello, Asha", "Hello, Asha!"]
        : [...answer].sort();
  const hint = example.why
    ? ([example.why.en, example.why["hi-Latn"]] as const)
    : hints[example.id];
  if (!hint) throw new Error("Missing prediction explanation");
  return {
    id: example.id,
    answer,
    options,
    why: { en: hint[0], "hi-Latn": hint[1] },
  };
}
